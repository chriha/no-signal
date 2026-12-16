<script lang="ts">
  import type { RecordModule } from "../../tools/records";
  import Frame from "../lib/Frame.svelte";
  import { opensWith } from "../lib/records";
  import { discover } from "../lib/station.svelte";
  import { inWords } from "../lib/story";

  let { record }: { record: RecordModule } = $props();
  let words = $state("");
  let refused = $state(false);

  function open(event: SubmitEvent) {
    event.preventDefault();
    if (opensWith(record, words)) discover(record.id);
    else refused = true;
  }
</script>

<Frame>
  <form class="mx-auto max-w-[38rem]" onsubmit={open}>
    <p class="font-mono text-system">{record.id}</p>
    <h1 tabindex="-1" class="mt-1 text-2xl font-medium">Sealed record</h1>
    <label class="mt-8 block text-quiet" for="passphrase">Passphrase</label>
    <div class="mt-2 flex flex-wrap gap-4">
      <input
        id="passphrase"
        class="field min-w-0 flex-1 basis-64"
        autocomplete="off"
        autocapitalize="characters"
        spellcheck="false"
        bind:value={words}
        oninput={() => (refused = false)}
      />
      <button class="min-h-12 bg-human px-6 font-medium text-ground transition-colors hover:bg-human/85">Open</button>
    </div>
    <p class="mt-4 min-h-12" aria-live="polite">
      {#if refused}Not accepted. The passphrase has {inWords(record.passphrase?.split(" ").length ?? 0)} words.{/if}
    </p>
  </form>
</Frame>
