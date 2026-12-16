<script lang="ts">
  import { onMount } from "svelte";
  import type { RecordModule } from "../../tools/records";
  import Connections from "../lib/Connections.svelte";
  import Controls from "../lib/Controls.svelte";
  import Masthead from "../lib/Masthead.svelte";

  let { record }: { record: RecordModule } = $props();
  let heading: HTMLHeadingElement;

  onMount(() => {
    scrollTo(0, 0);
    heading.focus({ preventScroll: true });
  });
</script>

<!-- A narrow, tall sheet under a single lamp. -->
<div class="lamp flex min-h-dvh flex-col">
  <Masthead />

  <main class="flex-1 px-0 pt-8 pb-16 sm:px-8 sm:pt-14">
    <article class="sheet fade-in mx-auto max-w-[38rem] px-5 py-10 [--fade:2s] sm:px-14 sm:py-16">
      <header>
        <p class="font-mono text-system">{record.id}</p>
        <h1 bind:this={heading} tabindex="-1" class="mt-1 text-2xl font-medium">{record.title}</h1>
      </header>

      <dl class="mt-8 grid grid-cols-[auto_1fr] gap-x-6 gap-y-1.5 border-y border-rule py-5 sm:gap-x-10">
        {#each record.fields as [name, value]}
          <dt class="text-quiet">{name}</dt>
          <dd>{value}</dd>
        {/each}
      </dl>

      <div class="record-body mt-8 text-[1.0625rem] leading-[1.7]">{@html record.html}</div>
    </article>
  </main>

  <footer class="flex flex-col gap-4 px-5 pb-[max(0.75rem,env(safe-area-inset-bottom))] sm:px-8 sm:pb-5 lg:flex-row lg:items-end lg:justify-between">
    <Connections />
    <Controls connected />
  </footer>
</div>

<style>
  .lamp {
    background: radial-gradient(ellipse 34rem 30rem at 50% 0, #1a231e, transparent);
  }

  .sheet {
    background: linear-gradient(#1a221e, var(--color-sheet) 32rem);
  }
</style>
