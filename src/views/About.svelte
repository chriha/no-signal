<script lang="ts">
  import { ambience } from "../lib/sound";
  import { deleteEverything, exportLog, importLog } from "../lib/station.svelte";

  let stage = $state<"idle" | "confirm" | "deleted">("idle");

  function erase() {
    ambience.stop();
    deleteEverything();
    stage = "deleted";
    loaded = undefined;
  }

  let loaded = $state<boolean>();

  function exportFile() {
    const url = URL.createObjectURL(new Blob([exportLog()], { type: "application/json" }));
    const link = document.createElement("a");
    link.href = url;
    link.download = "no-signal-station.json";
    link.click();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
  }

  async function importFile(input: HTMLInputElement) {
    const file = input.files?.[0];
    if (!file) return;
    loaded = importLog(await file.text());
    if (loaded) stage = "idle";
    // Choosing the same file again should work too.
    input.value = "";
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
    Your last five visits: when they were, what you opened, in what order and for how long. What you
    have found in the story, how the files looked when you first read them, and the answer you write in the Inbox. Also your sound and calm mode settings, and that you have read the notice. The story uses the visits.
    All of it is kept in this browser and sent nowhere. There are no accounts, cookies or analytics.
  </p>
  <p class="mt-3">
    The site never uses your camera, microphone or location, and reads no files except a station
    file that you choose below.
  </p>

  <h2 class="mt-10 text-lg font-medium">Move or back up</h2>
  <p class="mt-2">
    A station file holds everything listed above. Browsers sometimes clear stored data, and a file
    brings it back, here or on another device. Importing one replaces what this browser remembers.
  </p>
  <div class="mt-4 flex flex-wrap gap-4">
    <button class="min-h-12 border border-quiet px-5 transition-colors hover:border-human" onclick={exportFile}>
      Export station file
    </button>
    <label class="inline-flex min-h-12 cursor-pointer items-center border border-quiet px-5 transition-colors hover:border-human has-focus-visible:outline has-focus-visible:outline-offset-6 has-focus-visible:outline-system">
      Import station file
      <input
        type="file"
        accept=".json,application/json"
        class="sr-only"
        onchange={(event) => importFile(event.currentTarget)}
      />
    </label>
  </div>
  <p class="mt-3" aria-live="polite">
    {#if loaded === true}
      Imported. The story continues from that file.
    {:else if loaded === false}
      This is not a station file. Nothing was changed.
    {/if}
  </p>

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
