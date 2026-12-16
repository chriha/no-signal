<script lang="ts">
  import { ambience } from "../lib/sound";
  import { deleteEverything } from "../lib/station.svelte";

  let stage = $state<"idle" | "confirm" | "deleted">("idle");

  function erase() {
    ambience.stop();
    deleteEverything();
    stage = "deleted";
  }
</script>

<main class="mx-auto max-w-xl px-5 py-12 leading-relaxed sm:py-20">
  <a class="control text-quiet" href="#/">Back to the story</a>
  <h1 class="mt-6 text-2xl font-medium">About this site</h1>
  <p class="mt-4">
    NO SIGNAL is a work of fiction: a psychological horror story told through an abandoned network.
    The stations, the records and the people in them are invented.
  </p>

  <h2 class="mt-10 text-lg font-medium">What it stores</h2>
  <p class="mt-2">
    Your sound and calm mode settings, and that you have read the notice. They are kept in this
    browser and sent nowhere. There are no accounts, cookies or analytics.
  </p>
  <p class="mt-3">The site never uses your camera, microphone, location or files.</p>

  <h2 class="mt-10 text-lg font-medium">Delete everything</h2>
  <div aria-live="polite">
    {#if stage === "idle"}
      <p class="mt-2">This removes all of it from this browser. The story then treats you as new.</p>
      <button class="mt-4 min-h-12 border border-quiet px-5 transition-colors hover:border-human" onclick={() => (stage = "confirm")}>
        Delete everything
      </button>
    {:else if stage === "confirm"}
      <p class="mt-2">This cannot be undone.</p>
      <div class="mt-4 flex gap-6">
        <button class="min-h-12 bg-human px-5 font-medium text-ground" onclick={erase}>Yes, delete everything</button>
        <button class="control min-h-12 text-quiet" onclick={() => (stage = "idle")}>Keep it</button>
      </div>
    {:else}
      <p class="mt-2">Deleted. Nothing about you is left in this browser.</p>
    {/if}
  </div>
</main>
