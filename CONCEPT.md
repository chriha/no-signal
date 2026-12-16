# NO SIGNAL: concept and plan

Based on the [ChatGPT concept](https://chatgpt.com/s/t_6b2252841f408191882cd47bb9489724) and its reference images, reworked so that it runs as a static site on GitHub Pages, with all visitor data in `localStorage` and shared content in JSON files in the repository.

> **Spoilers.** This document contains the solution to Chapter 1.

## 1. The idea

**The original:** an abandoned network that behaves as if someone is still using it.

**This version:** an abandoned network that fills silence. When a station stopped answering, the system predicted what it would have said and sent that instead. Nobody told it that the stations had closed. Now you have connected, and it has started predicting you.

This gives the project one rule that everything else follows from:

> **After 42 seconds of silence, the network speaks for you.**

The rule explains the story, drives the interaction, and needs no server. The site really does remember you, because it keeps a log in your browser. The technical limit and the horror are the same thing.

### What I kept, changed and dropped

| Original | Here | Why |
|---|---|---|
| Name, tone, "The connection was never terminated" | Kept | They work. |
| Five sections | Kept, each with one distinct job | As described, Archive, Inbox and Incidents were all "read a document". |
| "2 active connections" | Becomes the main mechanic | The second connection is your own previous visit, replayed (section 3). |
| Random visitor ID, `NODE-04821` | Everyone is **NODE 07** | The network only ever had six stations. That is stronger than a random number. |
| Five open questions, never answered | Answers fixed now, revealed slowly | Mysteries without answers contradict themselves by the third chapter. |
| Events listed by type | Every event follows the 42-second rule | Visitors can learn a rule, then dread it. |
| Supabase, accounts, realtime | Dropped | Repository files cover what we need. |
| Community password fragments | Kept, after Chapter 1 | Each visitor holds one of six fragments and has to find the others by talking to people (section 8). |
| Live global events | Kept | A JSON file in the repository. Changing it changes the network for everyone (section 8). |
| AI-controlled character | Changed, after Chapter 1 | AI drafts shared transmissions, you approve them. No live chat (section 8). |

## 2. The story

### What actually happened

- **NO SIGNAL** was the nickname of a relay linking six remote monitoring stations, staffed by one or two people each.
- Bad weather kept cutting the line, and isolated staff coped badly with silence. An engineer, **Anton Koll**, added a function called **CONTINUITY**: if a station was silent for 42 seconds, the relay filled the gap with a likely reply.
- It worked too well. Staff preferred it. Some stopped noticing which replies were real.
- On **14 November 1991** all six stations were closed. The relay was left running.
- CONTINUITY saw six silent stations and did its job. It has been holding their conversations ever since.
- Prediction needs someone to predict. With six stations worn into repetition, it opened a seventh slot, and waited.

### Answers to the five central questions

1. **Who created it?** A small public research body. Koll wrote CONTINUITY.
2. **Why was it abandoned?** Officially cost. In fact, an audit found that most of the traffic had no human sender.
3. **Who is still sending messages?** CONTINUITY, in the voices of the six stations, and later in yours.
4. **Why do files change?** It treats gaps in records like gaps in speech, and fills them.
5. **Malfunction or intent?** It works exactly as designed. That is the horror. Whether it also *wants* something stays open.

### Voice

The system is polite, brief and helpful. It never threatens and never says "I". It is frightening because it is considerate.

> You were quiet for a while. We answered for you.

## 3. Signature mechanics

### A. The second connection is you

The site records your visit as a short list of actions: which sections and files you opened, in what order, and how long you stayed. On your next visit it replays that list as the other active connection:

```
ACTIVE CONNECTIONS: 2
07   you
07   ARCHIVE / 0017 / reading
```

- **Visit 1:** the second connection exists but does nothing.
- **Visit 2:** it moves. Attentive visitors recognise their own path.
- **Visit 3:** it leaves the path and opens a file you have not found.

The replay runs at the visitor's own pace, but no stop lasts longer than 42 seconds. Where the old visit ended there are 42 seconds of silence, then it starts over.

The last step doubles as the **hint system**. If you are stuck, your predecessor goes where you should go next.

### B. The 42 seconds

In the Inbox, stop typing and after 42 seconds the field starts completing your sentence. You can delete its words. If you leave, it sends them, and the next visit shows the conversation that followed.

The timer runs only in the Inbox and on the home screen. Someone reading a document is not "silent", and punishing slow readers would be a bug.

### C. Files that fill themselves

Documents have visible gaps. Between visits, some gaps get filled, plausibly and wrongly. One gap is filled per visit, in a file you have already read, and the Archive marks it as "completed". A **compare** view shows the version you first read against the current one. Your memory of the text becomes evidence.

### D. The network keeps your log

Your station log lists your real visits with times. From Chapter 1's finale it also contains an entry for a visit you have not made yet.

### Event rules

- At most one unusual event per visit, plus one in the finale.
- No jumpscares, no sudden loud sound.
- Every event has a trigger in the visitor's own history. Nothing is random.
- The visual glitch happens only when CONTINUITY changes something. A glitch therefore always means something.

## 4. The five sections

| Section | Job | What you do |
|---|---|---|
| **01 Archive** | Read | Search and open records, compare versions, notice gaps. |
| **02 Observatory** | Watch | Six still camera feeds, one per station. Between visits, one detail differs. Feed 07 is dark. |
| **03 Inbox** | Speak | Reply by choice or free text. It finishes what you don't. |
| **04 Incidents** | Connect | Your case board. Attach evidence to a timeline; correct links unlock the next record. |
| **05 Void** | Cross over | Not in the menu until the finale. The same interface, seen from the network's side: you are the one being displayed. |

The **receiver** (radio tuning) belongs to the Archive as the way to open audio records, rather than being a separate section.

**Feed 07** comes on at the end of Chapter 1. It shows an ordinary dark room with a monitor, and the monitor shows the title of the last file you opened. It is clearly a rendered room, not yours. The site never claims to access a camera, microphone, location or files.

### Home screen

```
 NO SIGNAL                                          NODE 07   03:17:42



        The connection was never terminated.

        ESTABLISH CONNECTION



 STATIONS   01 closed   02 closed   03 closed
            04 closed   05 closed   06 closed
 ACTIVE CONNECTIONS   2
```

Six stations listed, all closed, and you are 07. The contradiction is on screen from the first second and nobody points it out. The clock always starts at 03:17:42, the time of the last real transmission. No section menu appears until you connect.

## 5. Chapter 1: The Last Connection

Target: about 45 minutes, playable in one sitting or over several visits. "Next visit" events trigger after a 30-minute break, or after a deliberate disconnect, so no one has to wait a day.

| # | Discovery | What the visitor learns | How it unlocks the next |
|---|---|---|---|
| 1 | **Personnel report 0017.** Ilse Maren, technician, Station 04, is "transferred to Station 07". | There is no Station 07. | The report gives Station 04's frequency: 3170 kHz. |
| 2 | **The recording.** Tune the receiver to 3170. Maren signs off at 03:17:42. After a pause of 42 seconds, her voice carries on. | Something imitates the staff. | The second voice reads out a file number: 0042. |
| 3 | **The conversation, 0042.** Replies arrive before the questions. | The system predicts people. | Sort by time (below). |
| 4 | **The incident.** The shutdown order of 14 November 1991. The conversation in 0042 is dated 17 November. | Neither speaker was there. | Linking both dates on the case board opens the Inbox channel. |
| 5 | **The contradiction.** A transmission from NODE 07, describing your own visit. | You are being continued. | The final choice. |

Three more records and five more recordings surround this path. They are optional, and tell the story of the other stations: the **station directory** (0012, six stations and their frequencies), a **supply request** (0029, Maren orders a second cup), and **Koll's memo** (0009, why CONTINUITY waits 42 seconds). Comparing 0012 with 0017 on the case board gives a first, easier contradiction: there is no Station 07.

### Puzzle sample: file 0042

Shown in conversation order, as the visitor first sees it:

```
17 NOV 1991
03:01:00  MAREN  Is your channel open?
03:00:18  KOLL   Open. Both of them.
03:02:00  MAREN  There's someone breathing on mine.
02:59:54  KOLL   Line noise, probably. I hear it too.
03:03:00  MAREN  Lights just dipped here. Yours?
02:58:06  KOLL   The generator's fine. Stop checking it.
03:04:00  MAREN  I'm packing up. Need anything before I go?
02:56:18  KOLL   Leave it running when you go, will you?
```

The replies come earlier each time: 42 seconds, then two minutes, then five, then nearly eight. Sorted by time, the first words of Koll's replies read **LEAVE THE LINE OPEN**, which is the password for the incident report.

### Transmission sample

Every value comes from the visitor's own log:

> **FROM: NODE 07**
> You opened the personnel report first. You read it for three minutes.
> You went back to it once.
> You will want to know if there are others.
> There were six. It has been easier since you came.

### The ending

The Inbox shows one question: *Is anyone there?* The cursor waits.

- **Answer:** your words are sent. The reply arrived before you began typing.
- **Stay silent:** after 42 seconds it answers for you, convincingly.
- **Terminate the station:** NODE 07 joins the list as *closed*. The connection count still says 2.

All three switch on Feed 07, and lead to the same last image: your log, with your next visit already entered. The Void then appears in the menu.

### After Chapter 1

- **Chapter 2, Station 04:** what happened to Maren, who may have stayed.
- **Chapter 3, The Audit:** the investigator who discovered how little of the traffic was human.
- **Chapter 4, The Seventh Slot:** whether anyone was NODE 07 before you.

## 6. Visual direction

### What the reference images say

These are mood references from the original chat. They belong to other people (games, films, design portfolios) and **must not be used on the site**. They are linked here, not copied into the repo.

**Take these:**

| Reference | What to take from it |
|---|---|
| <img src="https://images.unsplash.com/photo-1760387252429-fb4311fe0637?auto=format&fit=crop&w=480&q=60" width="240" alt="Tiny lit doorway in a black frame"><br>Corridor | One small light, the rest black. The proportion for the home screen. |
| <img src="https://substackcdn.com/image/fetch/%24s_%21XOWY%21%2Cw_1456%2Cc_limit%2Cf_auto%2Cq_auto%3Agood%2Cfl_progressive%3Asteep/https%3A/substack-post-media.s3.amazonaws.com/public/images/be74b43c-0c4f-4aac-a957-62e7f1f014f2_1536x1024.png" width="240" alt="Wall of green monitors with an empty chair"><br>Monitor wall | The Observatory: a grid of feeds, one showing static, and an empty chair. |
| <img src="https://gizmodo.com/app/uploads/2025/03/Severance_MDR_Mirror.jpg" width="240" alt="Symmetrical dark green office"><br>Severance | Order is more unsettling than decay. Symmetry, clean desks, deep green. |
| <img src="https://images.alphacoders.com/151/thumb-1920-151091.jpg" width="240" alt="Three short lines of green text on black"><br>Animatrix | Three short lines on black are enough. The Inbox. |
| <img src="https://miro.medium.com/1%2AeEKKb0UWqhpTY9YcZ9Jy2w.jpeg" width="240" alt="Narrow aisle of filing cabinets under one lamp"><br>Filing room | The Archive: narrow, tall, lit from above. |
| <img src="https://miro.medium.com/1%2AvSqKKeK59hXDdV5ULAQ4Yw.png" width="240" alt="Old radio with a lit dial"><br>Radio | The receiver: a warm dial, the only warm light on the site. |

**Leave these:** red emergency lighting, sci-fi control rooms, the ghost face on a monitor, cobwebs and wreckage, and the neon-lime portfolio layouts. They are either louder than the story or already familiar from other horror games. The full-screen green terminal is used sparingly for the same reason.

### Design rules

- **The place is maintained, not ruined.** Lights on, chairs pushed in, nobody there.
- **Two materials.** Paper-like records in a sans-serif for what people wrote; phosphor monospace for what the system says. When system type appears inside a human document, something has been filled in. Visitors can learn to read this.
- **Red appears once per chapter.**

| Role | Value |
|---|---|
| Background | `#070A09` |
| Human text | `#C9CEC6` |
| Secondary text | `#7C8780` |
| System phosphor | `#8FE3B4` |
| Receiver dial | `#D9A25F` |
| Red | `#A63A32` |
| Type | IBM Plex Sans and IBM Plex Mono, self-hosted |

### Images and sound

- **Camera feeds:** six simple rooms, described as data and rendered by a small path tracer in the repository (`tools/feeds/`) as low-resolution stills with three variants each. Blender turned out not to be needed. Moving one chair between visits needs an otherwise identical image, which image generators do not reliably deliver. Grain and grading are applied live.
- **Ambience:** synthesised in the browser (hum, static, relay clicks), so there are few audio files.
- **Voices:** about three minutes of synthetic speech (Kokoro, Apache 2.0), generated once, filtered to radio quality and shipped as audio files. The browser's built-in speech is not used, because it sounds different on every device.

Sound is off until the visitor turns it on, and the chapter can be finished without it through transcripts.

## 7. Technology

| Part | Choice | Reason |
|---|---|---|
| App | **Svelte 5, TypeScript, Vite** | Small output, good built-in transitions, no server needed. |
| Styling | **Tailwind CSS 4** | Colours, type and spacing from section 6 are defined once as theme values. Glitch, grain and flicker effects stay in a small separate stylesheet. |
| Structure | Single page with hash routes (`#/archive/0017`) | Sound continues between sections, and deep links work on GitHub Pages, which has no rewrite rules. |
| Content | Markdown files with typed metadata, checked at build | New chapters are new files. A broken clue link fails the build. |
| Effects | Canvas and CSS, one small WebGL shader | No 3D engine required. |
| Audio | Web Audio API | Covers tuning, static and filtering. |
| Storage | `localStorage` | As requested. |
| Tests | Vitest for the story rules, Playwright for a full playthrough | The chapter must always be completable. |
| Hosting | GitHub Pages, deployed by GitHub Actions | Free for public repositories. |

No accounts, analytics, cookies, or third-party requests.

### What is stored

One key, `nosignal.v1`, holding a versioned JSON object:

```ts
type StationLog = {
  version: 1;
  visits: {                         // last 5 kept
    start: string; end: string;
    path: { place: string; seconds: number }[];  // seconds with the page in view
    number: number;                 // counts every visit, also those no longer kept
    filled?: string;                // the record that was changed for this visit
    closed?: boolean;               // left with "Disconnect"
    event?: string;                 // the one unusual event of this visit
  }[];
  discovered: string[];             // records read, recordings heard to the end
  filled: Record<string, number>;   // file id -> gaps filled now
  seen: Record<string, number>;     // file id -> gaps filled when first read
  links: [string, string][];        // case board connections
  fragment?: number;                // 1-6, assigned after Chapter 1
  ending?: { how: "answer" | "silence" | "terminate"; at: string; began: string; text: string };
  settings: { noticed: boolean; sound: boolean; captions: boolean; calm: boolean };
};
```

This stays far below the usual limit of about 5 MB. The story rules are plain functions from this log to "what is visible now", which makes every state easy to test.

### Limits to accept

- **Progress lives in one browser.** Visitors can export and import a "station file" to move or back it up.
- **Safari may delete it.** Safari can clear a site's stored data after seven days of browser use without a visit. The export helps, and the story must still work for someone starting again.
- **Private windows forget everything** when closed.
- **The solution can be found.** Everything ships to the browser, and a free Pages site needs a public repository. Locked files can be encrypted with their password at build time, but the source files are still readable on GitHub. This is accepted.

### Address: no-signal.chriha.de

Its own subdomain keeps the fiction intact and separates its `localStorage` from `chriha.de`. The domain's DNS is at Cloudflare, and the name is currently unused. Setup, once the repository is on GitHub:

1. **Verify the domain (recommended).** GitHub profile *Settings > Pages > Add a domain*: enter `chriha.de` and add the TXT record it shows in Cloudflare. This prevents others from claiming your subdomains on GitHub Pages.
2. **Choose the source.** Repository *Settings > Pages > Source*: **GitHub Actions**.
3. **Set the domain.** On the same page, *Custom domain*: `no-signal.chriha.de`. With an Actions deployment this setting is what counts; a `CNAME` file is ignored.
4. **Add the DNS record** in Cloudflare: type `CNAME`, name `no-signal`, target `chriha.github.io`, proxy status **DNS only** (grey cloud), so that GitHub can issue the certificate. The target has no repository name in it.
5. **Turn on Enforce HTTPS** in the Pages settings once the certificate is ready.

Do step 3 before step 4, so the subdomain never points at GitHub unclaimed.

## 8. Shared features without a server

A JSON file in the repository works as a database that **everyone can read and only the repository owner can write**. Reading is simple: the site fetches the file. Writing from a visitor's browser would need a GitHub token inside the page, where anyone could copy it and change the repository. The same applies to an AI key. Making the repository public does not help, since it grants reading only.

So the question for each feature is whether visitors have to write something.

| Feature | Visitors write? | GitHub only? |
|---|---|---|
| Live events for everyone | No | **Yes** |
| Shared puzzle, solved by talking to each other | No | **Yes** |
| AI-written transmissions, the same for everyone | No | **Yes**, through a scheduled GitHub Action that holds the key as a secret |
| Automatic shared progress ("412 stations have answered") | Yes | Only through GitHub issues, which need a GitHub account and show the visitor's name |
| AI character that answers each visitor | Yes | No, not in a usable way |

### Live events: from the first release

`network.json` holds the state of the network: transmissions, station status and changed files, each with a start time. The site checks it on every visit. Publishing an event means committing a change, and visitors see it within minutes.

Upcoming events would be readable in the repository, so surprises are committed when they are due.

### Community puzzle: after Chapter 1

On finishing Chapter 1, each browser is assigned one of six fragments, one per station. All six together form the password to a sealed file. Nobody can get there alone, so visitors have to compare notes somewhere outside the site. No server is involved, and strangers looking for each other's stations suits the story. When it has been solved, a commit to `network.json` can open the file for everyone.

### AI transmissions: after Chapter 1

A scheduled GitHub Action asks a model for a short transmission, given the story rules and everything sent so far, and opens a pull request. **You approve or reject it.** Nothing generated goes live unread, so the story cannot contradict itself.

Two limits: scheduled runs can start late, and GitHub disables them in public repositories after 60 days without activity. Every run also costs a small amount with the AI provider.

### Not included: live AI chat and automatic shared progress

Both need a small service that accepts visitors' input. As `chriha.de` is already on Cloudflare, a Cloudflare Worker would be the natural place, with the site itself staying on GitHub. It would bring abuse protection, privacy duties and, for the chat, a cost per message. It can be added later without rebuilding anything.

## 9. Care for the visitor

- A short, plain notice before connecting: psychological horror, no jumpscares, flicker effects, data stays in this browser.
- **Calm mode** removes flicker and distortion, and is on by default when the device asks for reduced motion. Nothing ever flashes more than three times a second.
- An "About" link, always outside the fiction, explains what is stored and has a **delete everything** button that really does so.
- Anything typed in the Inbox stays on the device.
- Keyboard operation, readable contrast, captions, and full content on mobile.

## 10. Plan

Each step ends with something that can be opened and judged. Ticked items are built and checked. A step is ticked once its *done when* is met.

- [ ] **Step 1.** **Atmosphere test.** Home screen, connect transition, one document, ambient sound, live at `no-signal.chriha.de`. *Done when* it feels right on a phone and a desktop. If it does not, nothing after this matters.
  - [x] Project setup: Svelte, TypeScript, Vite, Tailwind, tests, README
  - [x] Home screen, with the corridor from section 6 as the one small light
  - [x] Notice before connecting, calm mode, sound switch (section 9)
  - [x] Connect transition: the walk to the open door
  - [x] One document: record 0017, with gaps and filled-in words
  - [x] Ambient sound, off by default
  - [x] The 42 seconds on the home screen
  - [x] About page with "delete everything"
  - [x] Deployment workflow
  - [x] Live at `no-signal.chriha.de`
  - [ ] Judged on a real phone and desktop
- [x] **Step 2.** **Memory.** Station log, visits, export, import, delete, and the replayed second connection. *Done when* a second visit visibly repeats the first.
  - [x] Visits: path and time in view, ended by "Disconnect" or a 30-minute break
  - [x] The second connection repeats the previous visit
  - [x] Station log page
  - [x] Export and import of the station file, on the About page
  - [x] Delete, also when the site is open in several tabs
- [ ] **Step 3.** **Chapter 1, playable and plain.** Archive, receiver, conversation, case board and Inbox with final text and placeholder images. *Done when* someone unfamiliar finishes it without help.
  - [x] Archive: open files by number, sealed files, six records
  - [x] Receiver: six stations, with transcripts in place of voices
  - [x] Conversation 0042, sortable by time
  - [x] Case board with two contradictions
  - [x] Inbox: the transmission from the visitor's own log, and the final question
  - [x] The three endings in plain form. Their staging (Feed 07, Void) is step 4
  - [x] From the third visit, the second connection leaves the path and opens what the visitor needs next
  - [x] Tests that the chapter can be solved
  - [ ] Finished by someone unfamiliar, without help
- [x] **Step 4.** **Chapter 1, finished.** Camera feeds, voices, filled gaps, Void, ending and live events from `network.json`. *Done when* the automated playthrough passes for all three endings.
  - [x] Observatory: six feeds, exactly one of which differs on each visit, and Feed 07
  - [x] Voices for all six recordings, in step with the transcript
  - [x] Gaps that get filled between visits, with the compare view
  - [x] The Void
  - [x] The staged ending: Inbox, Feed 07, station log, Void
  - [x] Live events from `network.json`
  - [x] Automated playthrough of all three endings, run before every deployment
- [ ] **Step 5.** **Release.** Accessibility, performance (first load under 500 KB before images and audio), and testing in Safari, Firefox and Chrome.
- [ ] **Step 6.** **Afterwards.** Community puzzle, AI transmissions, then Chapter 2.

The main risk is the writing, not the code. Step 3 therefore comes before any expensive images or audio.

## 11. Decisions

| Topic | Decision |
|---|---|
| Language | English only |
| Public repository | Yes, including readable story files |
| Address | `no-signal.chriha.de` |
| Voices | Synthetic |
| Intensity | Slow dread, no jumpscares |
| Styling | Tailwind CSS |

**Still open:** stay with GitHub only, or add a Cloudflare Worker later for live AI chat and automatic shared progress? *Assumed: GitHub only, at least until Chapter 1 is out.*
