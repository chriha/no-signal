<script lang="ts">
  import { route } from "./lib/route.svelte";
  import { getRecord } from "./lib/records";
  import { ambience } from "./lib/sound";
  import { log } from "./lib/station.svelte";
  import About from "./views/About.svelte";
  import Home from "./views/Home.svelte";
  import Record from "./views/Record.svelte";

  const FIRST_RECORD = "#/archive/0017";

  const current = $derived(route.current);
  const record = $derived(current.view === "record" ? getRecord(current.id) : undefined);
  // A shared link still passes the notice first, then leads where it points.
  const inside = $derived(record !== undefined && log.settings.noticed);

  $effect(() => ambience.enter(inside ? "record" : "corridor"));

  $effect(() => {
    document.title = inside && record ? `${record.id} ${record.title}, NO SIGNAL` : "NO SIGNAL";
  });

  // With sound already on, the first click or key press brings it back.
  function wake() {
    if (log.settings.sound) ambience.start();
  }
</script>

<svelte:window onpointerup={wake} onkeyup={wake} />

{#if current.view === "about"}
  <About />
{:else if inside && record}
  {#key record.id}<Record {record} />{/key}
{:else}
  <Home destination={record ? `#/archive/${record.id}` : FIRST_RECORD} />
{/if}
