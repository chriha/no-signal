<script lang="ts">
  import { onMount } from "svelte";
  import { createCorridor } from "../lib/corridor";

  type Props = { walking: boolean; dimmed: boolean; calm: boolean; onarrive: () => void };
  let { walking, dimmed, calm, onarrive }: Props = $props();

  const WALK_SECONDS = 7;
  const CALM_FADE_SECONDS = 1.2;

  let canvas: HTMLCanvasElement;
  let supported = $state(true);

  // Slow first steps, then a steady pace up to the door.
  const pace = (x: number) => x * x * (2 - x) ** 1.2;

  onMount(() => {
    const draw = createCorridor(canvas);
    supported = draw !== undefined;

    let frame = 0;
    let last = performance.now();
    let progress = 0;
    let light = 0;
    let grain = 0;
    let grainAge = 0;
    let arrived = false;

    const tick = (now: number) => {
      const delta = Math.min((now - last) / 1000, 0.1);
      last = now;

      // The light comes up on arrival, and sinks while the network is speaking.
      const target = calm && walking ? 0 : dimmed ? 0.45 : 1;
      light += (target - light) * Math.min(1, delta * (calm && walking ? 4 : 1.1));

      if (walking) progress = Math.min(1, progress + delta / (calm ? CALM_FADE_SECONDS : WALK_SECONDS));

      grainAge += delta;
      if (!calm && grainAge > 1 / 12) {
        grain = (grain + 1) % 97;
        grainAge = 0;
      }

      draw?.({ walk: calm ? 0 : pace(progress), light, grain });

      if (progress === 1 && !arrived) {
        arrived = true;
        onarrive();
        return;
      }
      frame = requestAnimationFrame(tick);
    };
    frame = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frame);
  });
</script>

<canvas bind:this={canvas} class="absolute inset-0 size-full" class:hidden={!supported} aria-hidden="true"></canvas>
{#if !supported}
  <div class="absolute top-[38%] left-1/2 h-[7vh] w-[3vh] -translate-x-1/2 bg-human" aria-hidden="true"></div>
{/if}
