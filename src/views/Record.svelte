<script lang="ts">
  import { onMount } from "svelte";
  import type { RecordModule } from "../../tools/records";
  import Conversation from "../lib/Conversation.svelte";
  import Frame from "../lib/Frame.svelte";
  import { network } from "../lib/network.svelte";
  import { discover, log, markSeen } from "../lib/station.svelte";
  import { foundEvidence } from "../lib/story";

  let { record }: { record: RecordModule } = $props();

  const noted = $derived(foundEvidence([record.id])[0]);

  const latest = $derived(
    Math.min(record.versions.length - 1, Math.max(log.filled[record.id] ?? 0, network.files[record.id] ?? 0)),
  );
  const first = $derived(Math.min(latest, log.seen[record.id] ?? latest));
  let asFirstRead = $state(false);
  const version = $derived(asFirstRead ? first : latest);

  // A glitch always means that the network has changed something.
  const changed = $derived(log.visits.at(-1)?.filled === record.id && !log.settings.calm);

  onMount(() => {
    discover(record.id);
    markSeen(record.id, latest);
  });
</script>

<Frame lamp>
  <article class="sheet mx-auto max-w-[38rem] px-5 py-10 sm:px-14 sm:py-16">
    <header>
      <p class="font-mono text-system">{record.id}</p>
      <h1 tabindex="-1" class="mt-1 text-2xl font-medium">{record.title}</h1>
    </header>

    <dl class="mt-8 grid grid-cols-[auto_1fr] gap-x-6 gap-y-1.5 border-y border-rule py-5 sm:gap-x-10">
      {#each record.fields as [name, value]}
        <dt class="text-quiet">{name}</dt>
        <dd>{value}</dd>
      {/each}
    </dl>

    {#if record.conversation.length}<Conversation lines={record.conversation} />{/if}
    {#if first < latest}
      <div class="mt-6 flex flex-wrap gap-x-6 text-sm text-quiet" role="group" aria-label="Compare versions">
        <button class="control aria-pressed:text-human" aria-pressed={!asFirstRead} onclick={() => (asFirstRead = false)}>
          As it is now
        </button>
        <button class="control aria-pressed:text-human" aria-pressed={asFirstRead} onclick={() => (asFirstRead = true)}>
          As you first read it
        </button>
      </div>
    {/if}
    {#key version}
      <div class={["record-body mt-8 text-[1.0625rem] leading-[1.7]", changed && "glitch"]}>
        {@html record.versions[version]}
      </div>
    {/key}
  </article>

  {#if noted}
    <p class="mx-auto mt-6 max-w-[38rem] px-5 text-sm text-quiet sm:px-14">
      Noted in <a class="py-3 underline underline-offset-4 hover:text-human" href="#/incidents">Incidents</a>: {noted.text}
    </p>
  {/if}
</Frame>

<style>
  .sheet {
    background: linear-gradient(#1a221e, var(--color-sheet) 32rem);
  }
</style>
