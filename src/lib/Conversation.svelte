<script lang="ts">
  import type { ConversationLine } from "../../tools/records";

  let { lines }: { lines: ConversationLine[] } = $props();
  let byTime = $state(false);

  const shown = $derived(byTime ? lines.toSorted((a, b) => a.time.localeCompare(b.time)) : lines);
</script>

<div class="mt-6 flex flex-wrap gap-x-6 text-sm text-quiet" role="group" aria-label="Order of the lines">
  <button class="control aria-pressed:text-human" aria-pressed={!byTime} onclick={() => (byTime = false)}>
    Question, then answer
  </button>
  <button class="control aria-pressed:text-human" aria-pressed={byTime} onclick={() => (byTime = true)}>
    By time sent
  </button>
</div>

<!-- Monospace throughout: neither speaker was a person. -->
<ol class="mt-3 flex flex-col gap-4 font-mono text-[0.95rem] text-system">
  {#each shown as line (line.time)}
    <li class="sm:grid sm:grid-cols-[9.5rem_1fr]">
      <span class="opacity-70"><span class="tabular-nums">{line.time}</span> {line.who}</span>
      <p>{line.text}</p>
    </li>
  {/each}
</ol>
