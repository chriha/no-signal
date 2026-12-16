<script lang="ts">
  import Connections from "../lib/Connections.svelte";
  import Controls from "../lib/Controls.svelte";
  import Masthead from "../lib/Masthead.svelte";
  import { network } from "../lib/network.svelte";
  import { onSilence } from "../lib/silence";
  import { ambience } from "../lib/sound";
  import { log, markSilence, updateSettings } from "../lib/station.svelte";
  import Corridor from "./Corridor.svelte";
  import Notice from "./Notice.svelte";

  let { destination }: { destination: string } = $props();

  let stage = $state<"waiting" | "notice" | "connecting">("waiting");
  let spoken = $state(0);
  let skippable = false;

  const STATIONS = $derived(["01", "02", "03", "04", "05", "06", ...(log.ending?.how === "terminate" ? ["07"] : [])]);

  // At most one unusual event per visit.
  const hadEvent = $derived(log.visits.at(-1)?.event !== undefined);

  $effect(() => {
    if (stage !== "waiting" || hadEvent) return;
    return onSilence(() => {
      markSilence();
      spoken = 1;
      ambience.click();
      setTimeout(() => (spoken = 2), 3500);
    });
  });

  function establish() {
    if (log.settings.noticed) connect();
    else stage = "notice";
  }

  function connect() {
    stage = "connecting";
    ambience.click();
    ambience.approach(6);
    setTimeout(() => (skippable = true), 700);
  }

  function arrive() {
    // Only now, because a shared link opens its page as soon as this is set.
    updateSettings({ noticed: true });
    if (location.hash !== destination) location.hash = destination;
  }

  function skip() {
    if (stage === "connecting" && skippable) arrive();
  }
</script>

<svelte:window onpointerdown={skip} onkeydown={skip} />

<div class="relative flex min-h-dvh flex-col overflow-hidden">
  <Corridor
    walking={stage === "connecting"}
    dimmed={stage === "notice" || spoken === 1}
    calm={log.settings.calm}
    onarrive={arrive}
  />

  <div class="relative flex flex-1 flex-col transition-opacity duration-1000" class:opacity-0={stage === "connecting"}>
    <Masthead />

    <main class="flex flex-1 flex-col items-center px-5 pt-[46dvh] text-center">
      {#if stage !== "notice"}
        <h1 class="text-lg text-balance sm:text-xl">The connection was never terminated.</h1>
        <button
          class="mt-5 min-h-12 px-4 font-mono text-system underline decoration-system/40 underline-offset-8 transition-colors hover:decoration-system"
          onclick={establish}
          disabled={stage === "connecting"}
        >
          ESTABLISH CONNECTION
        </button>
        <div class="mt-5 min-h-16 font-mono text-sm text-system" aria-live="polite">
          {#if spoken >= 1}
            <p class="fade-in"><span class="mr-4">07</span>I'm here.</p>
          {/if}
          {#if spoken >= 2}
            <p class="fade-in mt-2">You were quiet for a while. We answered for you.</p>
          {/if}
        </div>
      {/if}
    </main>

    <footer class="flex flex-col gap-4 px-5 pb-[max(0.75rem,env(safe-area-inset-bottom))] sm:px-8 sm:pb-5 lg:flex-row lg:items-end lg:justify-between">
      <div class="flex flex-col gap-4 sm:flex-row sm:items-end sm:gap-12">
        <div class="font-mono text-sm text-system">
          <h2 class="mb-1">STATIONS</h2>
          <ul class="grid w-fit grid-cols-2 gap-x-8 sm:grid-cols-3">
            {#each STATIONS as station}
              <li>{station} {network.stations[station] ?? "closed"}</li>
            {/each}
          </ul>
        </div>
        <Connections />
      </div>
      <Controls />
    </footer>
  </div>

  {#if stage === "notice"}
    <Notice onconnect={connect} oncancel={() => (stage = "waiting")} />
  {/if}
</div>
