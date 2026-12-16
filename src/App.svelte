<script lang="ts">
  import { untrack } from "svelte";
  import { route } from "./lib/route.svelte";
  import { getRecord } from "./lib/records";
  import { checkNetwork } from "./lib/network.svelte";
  import { ambience } from "./lib/sound";
  import { goTo, log } from "./lib/station.svelte";
  import type { Place } from "./lib/visits";
  import About from "./views/About.svelte";
  import Archive from "./views/Archive.svelte";
  import Home from "./views/Home.svelte";
  import Inbox from "./views/Inbox.svelte";
  import Incidents from "./views/Incidents.svelte";
  import Log from "./views/Log.svelte";
  import Observatory from "./views/Observatory.svelte";
  import Receiver from "./views/Receiver.svelte";
  import RecordView from "./views/Record.svelte";
  import Sealed from "./views/Sealed.svelte";
  import Void from "./views/Void.svelte";

  const FIRST_RECORD = "0017";
  const TITLES: Partial<Record<Place, string>> = {
    archive: "Archive",
    receiver: "Receiver",
    observatory: "Observatory",
    incidents: "Incidents",
    inbox: "Inbox",
    void: "Void",
    log: "Station log",
  };

  const current = $derived(route.current);
  const record = $derived(current.view === "record" ? getRecord(current.id) : undefined);
  // A shared link still passes the notice first, then leads where it points.
  const destination = $derived(
    record || !log.discovered.includes(FIRST_RECORD) ? `#/archive/${record?.id ?? FIRST_RECORD}` : "#/archive",
  );
  const place = $derived.by((): Place | undefined => {
    if (current.view === "about") return undefined;
    if (!log.settings.noticed) return "home";
    if (current.view === "record") return record ? `archive/${record.id}` : "archive";
    if (current.view === "void" && !log.ending) return "archive";
    return current.view;
  });

  const sealed = $derived(record?.passphrase !== undefined && !log.discovered.includes(record.id));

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
    const title =
      record && place !== "home"
        ? `${record.id} ${sealed ? "Sealed record" : record.title}`
        : place && TITLES[place];
    document.title = title ? `${title}, NO SIGNAL` : "NO SIGNAL";
  });

  // Once per visit, which also covers a visit that begins after a disconnect.
  const visit = $derived(log.visits.at(-1)?.start);
  $effect(() => {
    if (visit) void checkNetwork();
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
{:else if place === "archive"}
  <Archive />
{:else if place === "observatory"}
  <Observatory />
{:else if place === "void"}
  <Void />
{:else if place === "receiver"}
  <Receiver />
{:else if place === "incidents"}
  <Incidents />
{:else if place === "inbox"}
  <Inbox />
{:else if place !== "home" && record}
  {#key record.id}
    {#if sealed}<Sealed {record} />{:else}<RecordView {record} />{/if}
  {/key}
{:else}
  <Home {destination} />
{/if}
