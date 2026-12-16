<script lang="ts">
  import { onDestroy, tick } from "svelte";
  import { inbox } from "../../content/chapter1";
  import Frame from "../lib/Frame.svelte";
  import { network } from "../lib/network.svelte";
  import { getRecord } from "../lib/records";
  import { onSilence, SILENCE_SECONDS } from "../lib/silence";
  import { ambience } from "../lib/sound";
  import { end, log } from "../lib/station.svelte";
  import { isInboxOpen, transmission, type Ending } from "../lib/story";
  import { connectedVisits, VISITS_KEPT } from "../lib/visits";

  const SECONDS_BEFORE_SENDING = 8;

  let asked = $state(false);
  let closing = $state(false);
  let draft = $state("");
  /** What the network is writing for the visitor. */
  let completion = $state("");
  let began = 0;
  let field = $state<HTMLTextAreaElement>();
  let typing: ReturnType<typeof setInterval> | undefined;
  let sending: ReturnType<typeof setTimeout> | undefined;

  // As it was when the page opened. It does not change while it is being read.
  const letter = transmission(connectedVisits(log.visits), VISITS_KEPT, (id) => getRecord(id)?.title);

  $effect(() => {
    if (asked && !closing && !completion && !log.ending) return onSilence(speak);
  });

  onDestroy(() => {
    // Whoever leaves now has not taken the words back, so they are sent.
    if (completion) finish("silence");
  });

  async function reply() {
    asked = true;
    await tick();
    field?.focus();
  }

  function speak() {
    const written = draft.trimEnd();
    const finished = /[.!?…]$/.test(written);
    completion = written ? (finished ? written : written + inbox.continued) : inbox.unspoken;
    draft = written;
    ambience.click();
    typing = setInterval(() => {
      draft = completion.slice(0, draft.length + 1);
      if (draft.length < completion.length) return;
      clearInterval(typing);
      sending = setTimeout(() => finish("silence"), SECONDS_BEFORE_SENDING * 1000);
    }, 90);
  }

  function quiet() {
    clearInterval(typing);
    clearTimeout(sending);
  }

  // Any change by the visitor takes the words back.
  function write() {
    quiet();
    completion = "";
    began ||= Date.now();
  }

  function send(event: SubmitEvent) {
    event.preventDefault();
    if (completion) finish("silence");
    else if (draft.trim()) finish("answer");
  }

  function finish(how: Ending["how"]) {
    quiet();
    const now = Date.now();
    const text = how === "silence" ? completion : how === "answer" ? draft.trim() : "";
    end({ how, text, at: new Date(now).toISOString(), began: new Date(began || now).toISOString() });
    completion = "";
    ambience.click();
  }

  const time = (at: number) => new Date(at).toLocaleTimeString("en-GB");
</script>

<Frame>
  <div class="mx-auto max-w-[38rem]">
    <h1 tabindex="-1" class="text-2xl font-medium">Inbox</h1>

    {#if !isInboxOpen(log)}
      <p class="mt-8 font-mono text-system">No channel is open for node 07.</p>
      <p class="mt-4 text-quiet">
        A channel opens when the records can no longer explain themselves. Compare them in
        <a class="py-3 underline underline-offset-4 hover:text-human" href="#/incidents">Incidents</a>.
      </p>
    {:else}
      <section class="mt-8 font-mono leading-relaxed text-system" aria-label="Transmission">
        <p class="text-sm">FROM: NODE 07<br />TO: NODE 07</p>
        {#each letter as line}<p class="mt-4">{line}</p>{/each}
      </section>

      {#if log.ending}
        {@const { how, at, began, text } = log.ending}
        <section class="mt-10 border-t border-rule pt-8 font-mono leading-relaxed text-system" aria-live="polite">
          <p>{inbox.question}</p>
          {#if how === "answer"}
            <!-- In order of time: the reply was there before the first letter. -->
            <p class="mt-6 text-sm">{time(Date.parse(began) - SILENCE_SECONDS * 1000)} NETWORK</p>
            <p>{inbox.answered}</p>
            <p class="mt-6 text-sm">{time(Date.parse(at))} YOU</p>
            <p class="font-sans break-words whitespace-pre-wrap text-human">{text}</p>
          {:else if how === "silence"}
            <p class="mt-6 text-sm">{time(Date.parse(at))} YOU</p>
            <p class="break-words whitespace-pre-wrap">{text}</p>
            <p class="mt-6 text-sm">{time(Date.parse(at))} NETWORK</p>
            <p>{inbox.silent}</p>
          {:else}
            <p class="mt-6 text-sm">{time(Date.parse(at))} NETWORK</p>
            <p>{inbox.terminated}</p>
          {/if}
          <p class="mt-10">
            Feed 07 is on.
            <a class="py-3 underline underline-offset-4" href="#/observatory">Observatory</a>
          </p>
        </section>
      {:else if !asked}
        <button
          class="mt-10 min-h-12 bg-human px-6 font-medium text-ground transition-colors hover:bg-human/85"
          onclick={reply}
        >
          Reply
        </button>
      {:else}
        <form class="fade-in mt-10 border-t border-rule pt-8" onsubmit={send}>
          <label class="font-mono text-system" for="reply">{inbox.question}</label>
          <textarea
            id="reply"
            bind:this={field}
            bind:value={draft}
            oninput={write}
            rows="3"
            maxlength="500"
            autocomplete="off"
            class={["field mt-4 block w-full resize-none py-3", completion ? "font-mono text-system" : "font-sans"]}
          ></textarea>
          <div class="mt-4 flex flex-wrap items-center gap-x-6 gap-y-2">
            {#if closing}
              <button type="button" class="min-h-12 bg-human px-6 font-medium text-ground" onclick={() => finish("terminate")}>
                Close Station 07
              </button>
              <button type="button" class="control min-h-12 text-quiet" onclick={() => (closing = false)}>
                Keep the line open
              </button>
            {:else}
              <button class="min-h-12 bg-human px-6 font-medium text-ground transition-colors hover:bg-human/85">Send</button>
              <button
                type="button"
                class="control min-h-12 text-quiet"
                onclick={() => {
                  write();
                  closing = true;
                }}
              >
                Terminate the station
              </button>
            {/if}
          </div>
          <p class="mt-4 text-sm text-quiet">What you write stays in this browser.</p>
        </form>
      {/if}
    {/if}

    {#if network.transmissions.length}
      <section class="mt-14 border-t border-rule pt-6">
        <h2 class="text-quiet">To all stations</h2>
        {#each network.transmissions as { id, from, start, text } (id)}
          <article class="mt-5 font-mono text-system">
            <p class="text-sm">
              {from}, {new Date(start).toLocaleDateString("en-GB", { day: "numeric", month: "long", year: "numeric" })}
            </p>
            <p class="mt-1">{text}</p>
          </article>
        {/each}
      </section>
    {/if}
  </div>
</Frame>
