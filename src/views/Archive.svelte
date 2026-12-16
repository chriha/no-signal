<script lang="ts">
  import Frame from "../lib/Frame.svelte";
  import { getRecord, knownRecords } from "../lib/records";
  import { log } from "../lib/station.svelte";

  let number = $state("");
  let missing = $state("");

  const records = $derived(knownRecords(log.discovered));

  function open(event: SubmitEvent) {
    event.preventDefault();
    const digits = number.replace(/\D/g, "");
    if (!digits) return;
    const id = digits.padStart(4, "0");
    if (getRecord(id)) location.hash = `#/archive/${id}`;
    else missing = id;
  }
</script>

<Frame>
  <div class="mx-auto max-w-[38rem]">
    <h1 tabindex="-1" class="text-2xl font-medium">Archive</h1>

    <form class="mt-8" onsubmit={open}>
      <label class="text-quiet" for="number">Open a file by its number</label>
      <div class="mt-2 flex gap-4">
        <input
          id="number"
          class="field w-32 tabular-nums"
          inputmode="numeric"
          autocomplete="off"
          maxlength="4"
          placeholder="0000"
          bind:value={number}
          oninput={() => (missing = "")}
        />
        <button class="min-h-12 bg-human px-6 font-medium text-ground transition-colors hover:bg-human/85">Open</button>
      </div>
      <p class="mt-3 min-h-6" aria-live="polite">{#if missing}There is no file {missing}.{/if}</p>
    </form>

    <h2 class="mt-6 text-quiet">Files you know of</h2>
    <ul class="mt-3 border-t border-rule">
      {#each records as record (record.id)}
        {@const read = log.discovered.includes(record.id)}
        <li class="border-b border-rule">
          <a class="flex min-h-14 items-center gap-5 transition-colors hover:bg-sheet" href="#/archive/{record.id}">
            <span class="font-mono text-system">{record.id}</span>
            <span class="flex-1">{record.passphrase && !read ? "Sealed record" : record.title}</span>
            {#if read && log.visits.at(-1)?.filled === record.id}
              <span class="font-mono text-sm text-system">completed</span>
            {/if}
            {#if !read}<span class="text-sm text-quiet">{record.passphrase ? "sealed" : "not read"}</span>{/if}
          </a>
        </li>
      {/each}
    </ul>
  </div>
</Frame>
