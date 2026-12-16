<script lang="ts">
  import { route } from "./route.svelte";
  import { isInboxOpen } from "./story";
  import { clock, formatTime } from "./clock.svelte";
  import { log } from "./station.svelte";

  let { sections = false }: { sections?: boolean } = $props();

  const SECTIONS = $derived([
    ["archive", "Archive"],
    ["observatory", "Observatory"],
    ["receiver", "Receiver"],
    ["incidents", "Incidents"],
    ["inbox", "Inbox"],
    ...(log.ending ? [["void", "Void"]] : []),
  ]);
  const waiting = $derived(isInboxOpen(log) && !log.ending);
  const here = $derived(route.current.view === "record" ? "archive" : route.current.view);

  const start = $derived(Date.parse(log.visits.at(-1)?.start ?? ""));
  const time = $derived(formatTime(clock.now - (start || clock.now)));
</script>

<header class="px-5 pt-[max(0.75rem,env(safe-area-inset-top))] text-sm sm:px-8 sm:pt-5">
  <div class="flex items-center justify-between">
  <a class="control" href="#/">NO SIGNAL</a>
  <p class="flex gap-6 font-mono text-system">
    <span>NODE 07</span>
    <span class="tabular-nums" role="timer" aria-label="Station time">{time}</span>
  </p>
  </div>
  {#if sections}
    <nav class="flex flex-wrap gap-x-4 text-quiet sm:gap-x-6" aria-label="Sections">
      {#each SECTIONS as [id, name]}
        <a class="control aria-[current]:text-human" href="#/{id}" aria-current={here === id ? "page" : undefined}>
          {name}{#if id === "inbox" && waiting}<span class="ml-2 font-mono text-system">1<span class="sr-only"> new</span></span>{/if}
        </a>
      {/each}
    </nav>
  {/if}
</header>
