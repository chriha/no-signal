<script lang="ts">
  import { log } from "./station.svelte";
  import { describe, secondConnection } from "./visits";

  const other = $derived(secondConnection(log.visits));
  const status = $derived.by(() => {
    if (!other.place) return "silent";
    if (other.silent) return `${describe(other.place)} / silent`;
    return `${describe(other.place)} / ${other.place === "home" ? "waiting" : "reading"}`;
  });
</script>

<div class="font-mono text-sm text-system">
  <h2 class="mb-1">ACTIVE CONNECTIONS 2</h2>
  <ul>
    <li><span class="mr-4">07</span>you</li>
    <li><span class="mr-4">07</span>{#key status}<span class="fade-in">{status}</span>{/key}</li>
  </ul>
</div>
