<script lang="ts">
  import Feed from "../lib/Feed.svelte";
  import Frame from "../lib/Frame.svelte";
  import { network } from "../lib/network.svelte";
  import { getRecord } from "../lib/records";
  import { log } from "../lib/station.svelte";
  import { changedFeed, feedVariant, lastRecord } from "../lib/story";

  const STATIONS = ["01", "02", "03", "04", "05", "06"];

  let dialog: HTMLDialogElement;
  let enlarged = $state<string>();

  const visit = $derived(log.visits.at(-1)?.number ?? 1);
  // On a screen in a room that nobody is in: the file this visitor opened last.
  const lastTitle = $derived.by(() => {
    const record = getRecord(lastRecord(log.visits) ?? "");
    return record ? `${record.id} ${record.title}` : "NODE 07";
  });

  function enlarge(station: string) {
    enlarged = station;
    dialog.showModal();
  }
</script>

<Frame>
  <div class="mx-auto max-w-6xl">
    <h1 tabindex="-1" class="text-2xl font-medium">Observatory</h1>
    <p class="mt-3 text-quiet">One camera for each station. The images are sent once for every visit.</p>

    {#if log.ending}
      <figure class="mx-auto mt-8 max-w-3xl">
        <Feed station="07" title={lastTitle} />
        <figcaption class="mt-3 font-mono text-sm text-system">
          <p>07 connected</p>
          <p class="mt-3">
            Your next visit has been entered in the
            <a class="py-3 underline underline-offset-4" href="#/log">station log</a>.
          </p>
        </figcaption>
      </figure>
    {/if}

    <ul class="mt-8 grid grid-cols-2 gap-x-3 gap-y-5 sm:gap-x-4 lg:grid-cols-3">
      {#each STATIONS as station}
        <li>
          <button class="block w-full text-left" onclick={() => enlarge(station)}>
            <Feed {station} variant={feedVariant(station, visit)} changed={changedFeed(visit) === station} />
            <span class="mt-2 block font-mono text-sm text-system">
              {station} {network.stations[station] ?? "closed"}<span class="sr-only">, enlarge</span>
            </span>
          </button>
        </li>
      {/each}
      {#if !log.ending}
        <li class="lg:col-start-2">
          <div class="aspect-4/3 border border-rule bg-black"></div>
          <p class="mt-2 font-mono text-sm text-system">07 no signal</p>
        </li>
      {/if}
    </ul>
  </div>
</Frame>

<dialog
  bind:this={dialog}
  aria-label="Camera at Station {enlarged}"
  class="m-auto w-full max-w-[min(64rem,calc((100dvh-6rem)*4/3))] bg-transparent text-system backdrop:bg-ground/90"
  onclose={() => (enlarged = undefined)}
>
  {#if enlarged}
    <Feed station={enlarged} variant={feedVariant(enlarged, visit)} />
    <form method="dialog" class="flex items-center justify-between px-5 font-mono text-sm">
      <span>{enlarged} {network.stations[enlarged] ?? "closed"}</span>
      <button class="control min-h-12 font-sans text-quiet">Close</button>
    </form>
  {/if}
</dialog>
