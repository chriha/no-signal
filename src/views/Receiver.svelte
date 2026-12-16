<script lang="ts">
  import { onDestroy } from "svelte";
  import { recordings } from "../../content/recordings";
  import Frame from "../lib/Frame.svelte";
  import { ambience } from "../lib/sound";
  import { discover, log } from "../lib/station.svelte";
  import { foundEvidence } from "../lib/story";

  const LOW = 2900;
  const HIGH = 3500;

  let frequency = $state(3000);
  let playing = $state(false);
  let elapsed = $state(0);
  let started = 0;
  let timer: ReturnType<typeof setInterval> | undefined;

  let voice = $state<HTMLAudioElement>();

  const nearest = $derived(
    recordings.reduce((a, b) => (Math.abs(+a.id - frequency) <= Math.abs(+b.id - frequency) ? a : b)),
  );
  const distance = $derived(Math.abs(+nearest.id - frequency));
  const tuned = $derived(distance <= 1 ? nearest : undefined);
  const heard = $derived(tuned !== undefined && log.discovered.includes(tuned.id));
  const lines = $derived(
    tuned?.lines.filter((line) => (playing ? line.at <= elapsed : heard)) ?? [],
  );
  const noted = $derived(tuned && heard && !playing ? foundEvidence([tuned.id])[0] : undefined);

  // The static thins out close to a station.
  $effect(() => ambience.static(tuned ? (voice ? 0.02 : playing ? 0.12 : 0.05) : Math.min(1, 0.25 + distance / 30)));

  // The transcript keeps the time. The voice joins it whenever the sound is on.
  $effect(() => {
    if (!playing || !tuned || !log.settings.sound) return;
    const audio = new Audio(`./voices/${tuned.id}.mp3`);
    audio.volume = 0.8;
    audio.addEventListener("canplay", () => (audio.currentTime = (performance.now() - started) / 1000), { once: true });
    // A recording that cannot be played still has its transcript.
    audio.play().catch(() => {});
    voice = audio;
    return () => {
      audio.pause();
      voice = undefined;
    };
  });

  onDestroy(() => {
    clearInterval(timer);
    ambience.static(0);
  });

  function stop() {
    clearInterval(timer);
    playing = false;
    elapsed = 0;
  }

  function tune(to: number) {
    const next = Math.min(HIGH, Math.max(LOW, to));
    // Within the width of one station, the recording goes on.
    if (tuned && Math.abs(+tuned.id - next) > 1) stop();
    frequency = next;
  }

  function play() {
    const recording = tuned;
    if (!recording) return;
    stop();
    ambience.click();
    started = performance.now();
    playing = true;
    timer = setInterval(() => {
      elapsed = (performance.now() - started) / 1000;
      if (elapsed < recording.seconds) return;
      stop();
      ambience.click();
      discover(recording.id);
    }, 200);
  }

  const clock = (seconds: number) =>
    `${Math.floor(seconds / 60)}:${String(Math.floor(seconds % 60)).padStart(2, "0")}`;
</script>

<Frame>
  <div class="mx-auto max-w-[38rem]">
    <h1 tabindex="-1" class="text-2xl font-medium">Receiver</h1>
    <p class="mt-3 text-quiet">The last recording from each station is kept on its own frequency.</p>

    <div class="mt-8 border border-rule p-5 sm:p-7">
      <label for="dial" class="sr-only">Frequency in kHz</label>
      <p class="font-mono text-4xl text-dial tabular-nums" aria-hidden="true">
        {frequency} <span class="text-base">kHz</span>
      </p>
      <input
        id="dial"
        type="range"
        class="mt-4 h-11 w-full accent-dial"
        min={LOW}
        max={HIGH}
        value={frequency}
        aria-valuetext="{frequency} kilohertz"
        oninput={(event) => tune(event.currentTarget.valueAsNumber)}
      />
      <div class="flex justify-between font-mono text-sm text-dial/70" aria-hidden="true">
        {#each [2900, 3000, 3100, 3200, 3300, 3400, 3500] as mark, index}
          <span class={[index % 2 === 1 && "max-sm:hidden"]}>{mark}</span>
        {/each}
      </div>
      <div class="mt-4 grid grid-cols-4 gap-2 font-mono text-dial">
        {#each [-10, -1, 1, 10] as step}
          <button
            class="min-h-11 border border-rule transition-colors hover:border-dial"
            aria-label="{step < 0 ? 'Down' : 'Up'} {Math.abs(step)} kHz"
            onclick={() => tune(frequency + step)}
          >
            {step > 0 ? "+" : "−"}{Math.abs(step)}
          </button>
        {/each}
      </div>
    </div>

    <div class="mt-8 min-h-56">
      <p aria-live="polite">
        {#if tuned}
          Station {tuned.station}, {tuned.date}
        {:else if distance <= 12}
          <span class="text-quiet">Static, and something behind it.</span>
        {:else}
          <span class="text-quiet">Static.</span>
        {/if}
      </p>

      {#if tuned}
        <div class="mt-3 flex items-center gap-6">
          <button
            class="min-h-12 bg-human px-6 font-medium text-ground transition-colors hover:bg-human/85"
            onclick={playing ? stop : play}
          >
            {playing ? "Stop" : heard ? "Play again" : "Play recording"}
          </button>
          <span class="font-mono text-system tabular-nums">{clock(elapsed)} / {clock(tuned.seconds)}</span>
        </div>
        <div class="mt-3 h-px bg-rule" aria-hidden="true">
          <div class="h-px bg-system" style:width="{(elapsed / tuned.seconds) * 100}%"></div>
        </div>
        <div class="mt-6 flex flex-col gap-3 text-[1.0625rem]" aria-live="polite">
          {#each lines as line (line.at)}
            <p class={["fade-in", line.network && "font-mono text-[0.94em] text-system"]}>{line.text}</p>
          {/each}
        </div>
        {#if noted}
          <p class="mt-8 text-sm text-quiet">
            Noted in <a class="py-3 underline underline-offset-4 hover:text-human" href="#/incidents">Incidents</a>: {noted.text}
          </p>
        {/if}
      {/if}
    </div>
  </div>
</Frame>
