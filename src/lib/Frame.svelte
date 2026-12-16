<script lang="ts">
  import { onMount, type Snippet } from "svelte";
  import Connections from "./Connections.svelte";
  import Controls from "./Controls.svelte";
  import Masthead from "./Masthead.svelte";

  let { children, lamp = false }: { children: Snippet; lamp?: boolean } = $props();
  let main: HTMLElement;

  onMount(() => {
    scrollTo(0, 0);
    main.querySelector("h1")?.focus({ preventScroll: true });
  });
</script>

<!-- Every page after connecting. Records are read under a single lamp. -->
<div class={["flex min-h-dvh flex-col", lamp && "lamp"]}>
  <Masthead sections />

  <main bind:this={main} class={["fade-in flex-1 pt-8 pb-16 sm:px-8 sm:pt-14", !lamp && "px-5"]}>
    {@render children()}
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
</style>
