<script lang="ts">
  import { contradictions } from "../../content/chapter1";
  import Frame from "../lib/Frame.svelte";
  import { link, log } from "../lib/station.svelte";
  import { compare, foundEvidence, isInboxOpen, isLinked } from "../lib/story";

  let chosen = $state<string[]>([]);
  let answer = $state("");

  const cards = $derived(foundEvidence(log.discovered));
  const found = $derived(contradictions.filter(({ pair }) => isLinked(log.links, pair)));

  // Choosing a third card lets go of the first.
  function choose(id: string) {
    answer = "";
    chosen = chosen.includes(id) ? chosen.filter((other) => other !== id) : [...chosen, id].slice(-2);
  }

  function check() {
    const [a, b] = chosen;
    if (!a || !b) return;
    const result = compare([a, b]);
    if (result.link) link(result.link);
    // A contradiction joins the list of those found, which says the same.
    answer = result.link ? "These cannot both be true." : result.text;
    chosen = [];
  }
</script>

<Frame>
  <div class="mx-auto max-w-[38rem]">
    <h1 tabindex="-1" class="text-2xl font-medium">Incidents</h1>
    <p class="mt-3 text-quiet">
      What you have found so far, by date. Choose two entries that cannot both be true.
    </p>

    {#if cards.length}
      <ol class="mt-8 flex flex-col gap-2">
        {#each cards as card (card.id)}
          {@const selected = chosen.includes(card.id)}
          <li>
            <button
              class={[
                "grid w-full gap-x-5 border px-4 py-3 text-left transition-colors sm:grid-cols-[4rem_1fr]",
                selected ? "border-human bg-sheet" : "border-rule hover:border-quiet",
              ]}
              aria-pressed={selected}
              onclick={() => choose(card.id)}
            >
              <span class="font-mono text-system">{card.id}</span>
              <span>
                <span class="block text-sm text-quiet">{card.date}</span>
                {card.text}
              </span>
            </button>
          </li>
        {/each}
      </ol>
      <div class="mt-5 flex flex-wrap items-center gap-x-6 gap-y-3">
        <button
          class="min-h-12 bg-human px-6 font-medium text-ground transition-colors enabled:hover:bg-human/85 disabled:bg-rule disabled:text-quiet"
          disabled={chosen.length < 2}
          onclick={check}
        >
          Compare
        </button>
        <p class="min-w-0 flex-1 basis-64" aria-live="polite">{answer}</p>
      </div>
    {:else}
      <p class="mt-8">Nothing yet. Read a file in the <a class="py-3 underline underline-offset-4" href="#/archive">Archive</a>.</p>
    {/if}

    <h2 class="mt-12 text-quiet">Contradictions found: {found.length} of {contradictions.length}</h2>
    <ul class="mt-3">
      {#each found as { pair, text } (pair.join())}
        <li class="fade-in border-t border-rule py-4">
          <p class="font-mono text-sm text-system">{pair.join(" / ")}</p>
          <p class="mt-1">{text}</p>
        </li>
      {/each}
    </ul>
    {#if isInboxOpen(log) && !log.ending}
      <p class="fade-in border-t border-rule pt-4 font-mono text-system">
        A channel has been opened for you.
        <a class="py-3 underline underline-offset-4" href="#/inbox">Inbox</a>
      </p>
    {/if}
  </div>
</Frame>
