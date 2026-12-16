<script lang="ts">
  import { onMount } from "svelte";
  import { ambience } from "../lib/sound";
  import { log, updateSettings } from "../lib/station.svelte";

  let { onconnect, oncancel }: { onconnect: () => void; oncancel: () => void } = $props();
  let dialog: HTMLDialogElement;

  onMount(() => dialog.showModal());

  function setSound(sound: boolean) {
    updateSettings({ sound });
    if (sound) ambience.start();
    else ambience.stop();
  }
</script>

<dialog
  bind:this={dialog}
  oncancel={(event) => {
    event.preventDefault();
    oncancel();
  }}
  aria-labelledby="notice-title"
  class="fade-in m-auto max-h-dvh w-full max-w-md bg-transparent p-6 text-human [--fade:500ms] backdrop:bg-ground/85"
>
  <h2 id="notice-title" class="text-xl">Before you connect</h2>
  <p class="mt-4">
    This is a psychological horror story. There are no jumpscares and no sudden loud sounds. Some
    scenes move, flicker or distort, and calm mode removes that.
  </p>
  <p class="mt-3">Anything the site remembers about you stays in this browser.</p>

  <div class="mt-6 flex flex-col">
    <label class="control gap-3">
      <input
        type="checkbox"
        class="size-4 accent-human"
        checked={log.settings.sound}
        onchange={(event) => setSound(event.currentTarget.checked)}
      />
      Sound
    </label>
    <label class="control gap-3">
      <input
        type="checkbox"
        class="size-4 accent-human"
        checked={log.settings.calm}
        onchange={(event) => updateSettings({ calm: event.currentTarget.checked })}
      />
      Calm mode
    </label>
  </div>

  <div class="mt-6 flex gap-6">
    <button class="min-h-12 bg-human px-6 font-medium text-ground transition-colors hover:bg-human/85" onclick={onconnect}>
      Connect
    </button>
    <button class="control min-h-12 text-quiet" onclick={oncancel}>Go back</button>
  </div>
</dialog>
