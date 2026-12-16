<script lang="ts">
  import { onMount } from "svelte";
  import Connections from "../lib/Connections.svelte";
  import Controls from "../lib/Controls.svelte";
  import Masthead from "../lib/Masthead.svelte";
  import { log } from "../lib/station.svelte";
  import { connectedVisits, describe, type Visit } from "../lib/visits";

  let heading: HTMLHeadingElement;

  const visits = $derived(connectedVisits(log.visits).reverse());

  onMount(() => {
    scrollTo(0, 0);
    heading.focus({ preventScroll: true });
  });

  const day = (at: string) =>
    new Date(at).toLocaleDateString("en-GB", { day: "numeric", month: "long", year: "numeric" });
  const time = (at: string) => new Date(at).toLocaleTimeString("en-GB", { hour: "2-digit", minute: "2-digit" });
  const duration = (seconds: number) =>
    `${Math.floor(seconds / 60)}:${String(Math.floor(seconds % 60)).padStart(2, "0")}`;

  function outcome(visit: Visit, index: number) {
    if (index === 0 && !visit.closed) return `${time(visit.start)}, connected`;
    return `${time(visit.start)} to ${time(visit.end)}, ${visit.closed ? "signed off" : "did not sign off"}`;
  }
</script>

<div class="flex min-h-dvh flex-col">
  <Masthead />

  <main class="fade-in mx-auto w-full max-w-[38rem] flex-1 px-5 pt-10 pb-16 font-mono text-system sm:pt-16">
    <h1 bind:this={heading} tabindex="-1" class="text-xl">STATION LOG 07</h1>

    <ol class="mt-8">
      {#each visits as visit, index (visit.start)}
        <li class="border-t border-rule py-5">
          <h2>{day(visit.start)}</h2>
          <p class="text-sm">{outcome(visit, index)}</p>
          <ul class="mt-3 text-sm">
            {#each visit.path as step}
              <li class="flex justify-between gap-6">
                {#if step.place.startsWith("archive/")}
                  <!-- The padding enlarges the tap area without moving the line. -->
                  <a class="py-3 underline decoration-system/40 underline-offset-4 hover:decoration-system" href="#/{step.place}">
                    {describe(step.place)}
                  </a>
                {:else}
                  <span>{describe(step.place)}</span>
                {/if}
                <span class="tabular-nums">{duration(step.seconds)}</span>
              </li>
            {/each}
          </ul>
        </li>
      {/each}
    </ol>
  </main>

  <footer class="flex flex-col gap-4 px-5 pb-[max(0.75rem,env(safe-area-inset-bottom))] sm:px-8 sm:pb-5 lg:flex-row lg:items-end lg:justify-between">
    <Connections />
    <Controls connected />
  </footer>
</div>
