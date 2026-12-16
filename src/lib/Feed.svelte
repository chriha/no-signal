<script lang="ts" module>
  /** Film grain, drawn once and shared by all feeds. */
  const grain = makeGrain();

  function makeGrain(): string {
    const canvas = Object.assign(document.createElement("canvas"), { width: 160, height: 160 });
    const context = canvas.getContext("2d");
    if (!context) return "none";
    const image = context.createImageData(160, 160);
    for (let i = 0; i < image.data.length; i += 4) {
      image.data.fill(Math.random() * 255, i, i + 3);
      image.data[i + 3] = 255;
    }
    context.putImageData(image, 0, 0);
    return `url(${canvas.toDataURL()})`;
  }
</script>

<script lang="ts">
  import { log } from "./station.svelte";

  type Props = { station: string; variant?: number; changed?: boolean; title?: string };
  let { station, variant, changed = false, title }: Props = $props();

  const name = $derived(variant === undefined ? station : `${station}-${variant}`);
  const calm = $derived(log.settings.calm);
</script>

<span class="feed relative block aspect-4/3 overflow-hidden bg-black">
  <img
    class={["size-full object-cover", changed && !calm && "glitch"]}
    src="./feeds/{name}.webp"
    alt={title === undefined ? `Camera at Station ${station}: the room is lit, and nobody is there.` : "A dark room with a desk and a lit monitor. Nobody is there."}
    width="640"
    height="480"
    decoding="async"
  />
  {#if title !== undefined}
    <span class="monitor font-mono text-system">{title}</span>
  {/if}
  <span class={["grain", !calm && "moving"]} style:background-image={grain} aria-hidden="true"></span>
</span>

<style>
  .feed {
    container-type: inline-size;
  }

  /* The screen of the monitor in feeds/07.webp. */
  .monitor {
    position: absolute;
    top: 31.5%;
    left: 35.5%;
    display: grid;
    width: 29%;
    height: 22%;
    place-content: center;
    font-size: 2.6cqi;
    line-height: 1.3;
    text-align: center;
  }

  .grain {
    position: absolute;
    inset: -80px;
    opacity: 0.09;
    mix-blend-mode: screen;
    pointer-events: none;
  }

  .moving {
    animation: grain 900ms steps(1) infinite;
  }

  @keyframes grain {
    0% { transform: translate(0, 0); }
    17% { transform: translate(-43px, 27px); }
    33% { transform: translate(31px, -58px); }
    50% { transform: translate(-66px, -19px); }
    67% { transform: translate(57px, 49px); }
    83% { transform: translate(-21px, 71px); }
  }
</style>
