<script lang="ts">
  import { ambience } from "./sound";
  import { disconnect, log, updateSettings } from "./station.svelte";
  import { connectedVisits } from "./visits";

  let { connected = false }: { connected?: boolean } = $props();

  const hasLog = $derived(connectedVisits(log.visits).length > 0);

  function toggleSound() {
    const sound = !log.settings.sound;
    updateSettings({ sound });
    if (sound) ambience.start();
    else ambience.stop();
  }
</script>

<nav class="flex flex-wrap gap-x-6 text-sm text-quiet" aria-label="Settings and information">
  {#if connected}
    <a class="control" href="#/" onclick={disconnect}>Disconnect</a>
  {/if}
  {#if hasLog}
    <a class="control" href="#/log">Station log</a>
  {/if}
  <button class="control" aria-pressed={log.settings.sound} onclick={toggleSound}>
    Sound {log.settings.sound ? "on" : "off"}
  </button>
  <button
    class="control"
    aria-pressed={log.settings.calm}
    onclick={() => updateSettings({ calm: !log.settings.calm })}
  >
    Calm mode {log.settings.calm ? "on" : "off"}
  </button>
  <a class="control" href="#/about">About</a>
</nav>
