<script lang="ts">
  import { clock, formatTime } from "./clock.svelte";
  import { log } from "./station.svelte";

  const start = $derived(Date.parse(log.visits.at(-1)?.start ?? ""));
  const time = $derived(formatTime(clock.now - (start || clock.now)));
</script>

<header class="flex items-center justify-between px-5 pt-[max(0.75rem,env(safe-area-inset-top))] text-sm sm:px-8 sm:pt-5">
  <a class="control" href="#/">NO SIGNAL</a>
  <p class="flex gap-6 font-mono text-system">
    <span>NODE 07</span>
    <span class="tabular-nums" role="timer" aria-label="Station time">{time}</span>
  </p>
</header>
