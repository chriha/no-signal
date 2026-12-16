<script lang="ts">
  import { log } from "./station.svelte";
  import { nextStep } from "./story";
  import { describe, secondConnection, type Place } from "./visits";

  const DOING: Partial<Record<Place, string>> = {
    home: "waiting",
    archive: "searching",
    observatory: "watching",
    receiver: "listening",
    inbox: "writing",
  };

  const other = $derived(secondConnection(log.visits, nextStep(log)));
  const status = $derived.by(() => {
    if (!other.place) return "silent";
    if (other.silent) return `${describe(other.place)} / silent`;
    return `${describe(other.place)} / ${DOING[other.place] ?? "reading"}`;
  });
</script>

<div class="font-mono text-sm text-system">
  <h2 class="mb-1">ACTIVE CONNECTIONS 2</h2>
  <ul>
    <li><span class="mr-4">07</span>you</li>
    <li><span class="mr-4">07</span>{#key status}<span class="fade-in">{status}</span>{/key}</li>
  </ul>
</div>
