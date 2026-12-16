<script lang="ts">
  import Frame from "../lib/Frame.svelte";
  import { log } from "../lib/station.svelte";
  import { nextVisit } from "../lib/story";
  import { connectedVisits, describe, type Visit } from "../lib/visits";

  const visits = $derived(connectedVisits(log.visits).reverse());

  const upcoming = nextVisit(new Date()).toISOString();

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

<Frame>
  <div class="mx-auto max-w-[38rem] font-mono text-system">
    <h1 tabindex="-1" class="text-xl">STATION LOG 07</h1>

    <ol class="mt-8">
      {#if log.ending}
        <!-- The only red in Chapter 1. -->
        <li class="border-t-2 border-alarm py-5">
          <h2>{day(upcoming)}</h2>
          <p class="text-sm">{time(upcoming)}, connected</p>
          <ul class="mt-3 text-sm">
            {#each ["CORRIDOR", "INBOX"] as place}
              <li class="flex justify-between gap-6"><span>{place}</span><span class="tabular-nums">0:42</span></li>
            {/each}
          </ul>
        </li>
      {/if}
      {#each visits as visit, index (visit.start)}
        <li class="border-t border-rule py-5">
          <h2>{day(visit.start)}</h2>
          <p class="text-sm">{outcome(visit, index)}</p>
          <ul class="mt-3 text-sm">
            {#each visit.path as step}
              <li class="flex justify-between gap-6">
                {#if step.place.startsWith("archive/")}
                  <!-- The padding enlarges the tap area without moving the line. -->
                  <span><a class="py-3 underline decoration-system/40 underline-offset-4 hover:decoration-system" href="#/{step.place}">{describe(step.place)}</a></span>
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

    {#if log.ending}
      <p class="border-t border-rule pt-8 font-sans text-sm text-quiet">
        End of Chapter 1. To play it again from the start, use "Delete everything" on the About page.
      </p>
    {/if}
  </div>
</Frame>
