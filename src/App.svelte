<script lang="ts">
  import { untrack } from "svelte";
  import { route } from "./lib/route.svelte";
  import { getRecord } from "./lib/records";
  import { ambience } from "./lib/sound";
  import { goTo, log } from "./lib/station.svelte";
  import type { Place } from "./lib/visits";
  import About from "./views/About.svelte";
  import Home from "./views/Home.svelte";
  import Log from "./views/Log.svelte";
  import Record from "./views/Record.svelte";

  const FIRST_RECORD = "#/archive/0017";

  const current = $derived(route.current);
  const record = $derived(current.view === "record" ? getRecord(current.id) : undefined);
  // A shared link still passes the notice first, then leads where it points.
  const place = $derived.by((): Place | undefined => {
    if (current.view === "about") return undefined;
    if (!log.settings.noticed) return "home";
    if (current.view === "log") return "log";
    return record ? `archive/${record.id}` : "home";
  });

  // Before the views render, so that they always have a visit to show.
  $effect.pre(() => {
    const next = place;
    untrack(() => goTo(next));
  });

  $effect(() => ambience.enter(place === "home" || !place ? "corridor" : "record"));

  // A deleted or imported log can switch the sound off.
  $effect(() => {
    if (!log.settings.sound) ambience.stop();
  });

  $effect(() => {
    const title = place === "log" ? "Station log" : place !== "home" && record && `${record.id} ${record.title}`;
    document.title = title ? `${title}, NO SIGNAL` : "NO SIGNAL";
  });

  // With sound already on, the first click or key press brings it back.
  function wake() {
    if (log.settings.sound) ambience.start();
  }
</script>

<svelte:window onpointerup={wake} onkeyup={wake} />

{#if current.view === "about"}
  <About />
{:else if place === "log"}
  <Log />
{:else if place !== "home" && record}
  {#key record.id}<Record {record} />{/key}
{:else}
  <Home destination={record ? `#/archive/${record.id}` : FIRST_RECORD} />
{/if}
