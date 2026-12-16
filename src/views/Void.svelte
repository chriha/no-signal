<script lang="ts">
  import { inbox } from "../../content/chapter1";
  import Frame from "../lib/Frame.svelte";
  import { network } from "../lib/network.svelte";
  import { onSilence, SILENCE_SECONDS } from "../lib/silence";
  import { log } from "../lib/station.svelte";
  import { expectedPlace } from "../lib/story";
  import { connectedVisits, describe } from "../lib/visits";

  const STATIONS = ["01", "02", "03", "04", "05", "06"];

  let quiet = $state(0);
  let answers = $state(0);

  const visits = $derived(connectedVisits(log.visits));
  const visit = $derived(log.visits.at(-1));
  const path = $derived(visits.flatMap((each) => each.path).slice(-6));
  const words = $derived(log.ending?.text || inbox.unspoken);

  // The same 42 seconds as everywhere, seen from the side that counts them.
  $effect(() => {
    void answers;
    quiet = 0;
    return onSilence(
      () => (answers += 1),
      (seconds) => (quiet = seconds),
    );
  });

  const facts = $derived<[string, string][]>([
    ["Connected since", visit ? new Date(visit.start).toLocaleTimeString("en-GB", { hour: "2-digit", minute: "2-digit" }) : ""],
    ["Visits", String(visit?.number ?? 1)],
    ["Expected next", describe(expectedPlace(visits))],
    ["Will say", words],
  ]);
</script>

<Frame>
  <div class="mx-auto max-w-[38rem] font-mono text-system">
    <h1 tabindex="-1" class="text-xl">NODE 07</h1>
    <p class="mt-3">This is how you look from here.</p>

    <dl class="mt-8 grid grid-cols-[auto_1fr] gap-x-6 gap-y-2 border-y border-rule py-5 sm:gap-x-10">
      {#each facts as [name, value]}
        <dt class="opacity-70">{name}</dt>
        <dd class="min-w-0 break-words">{value}</dd>
      {/each}
      <dt class="opacity-70">Silent for</dt>
      <dd role="timer" class="tabular-nums">{quiet} of {SILENCE_SECONDS} seconds</dd>
    </dl>
    <div class="mt-3 h-px bg-rule" aria-hidden="true">
      <div class="h-px bg-system" style:width="{(quiet / SILENCE_SECONDS) * 100}%"></div>
    </div>
    <div class="mt-5 min-h-6" aria-live="polite">
      {#if answers}
        <p class="fade-in">You were quiet. We answered for you{answers > 1 ? " again" : ""}.</p>
      {/if}
    </div>

    <h2 class="mt-8 opacity-70">Where you have been</h2>
    <ol class="mt-2">
      {#each path as step}<li>{describe(step.place)}</li>{/each}
    </ol>

    <h2 class="mt-8 opacity-70">Who is here</h2>
    <ul class="mt-2 grid w-fit grid-cols-2 gap-x-8 sm:grid-cols-3">
      {#each STATIONS as station}<li>{station} {network.stations[station] ?? "answering"}</li>{/each}
      <li>07 you</li>
    </ul>
  </div>
</Frame>
