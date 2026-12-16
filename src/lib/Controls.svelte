<script lang="ts">
  import { ambience } from "./sound";
  import { log, updateSettings } from "./station.svelte";

  let { disconnect = false }: { disconnect?: boolean } = $props();

  function toggleSound() {
    const sound = !log.settings.sound;
    updateSettings({ sound });
    if (sound) ambience.start();
    else ambience.stop();
  }
</script>

<nav class="flex flex-wrap gap-x-6 text-sm text-quiet" aria-label="Settings and information">
  {#if disconnect}
    <a class="control" href="#/">Disconnect</a>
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
