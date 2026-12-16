# NO SIGNAL

*The connection was never terminated.*

A psychological horror story for the browser, told through an abandoned network. It is a static site: no accounts, no server, no analytics. Whatever it remembers about a visitor stays in that visitor's `localStorage`.

**Status:** in development. The plan and its progress are in [CONCEPT.md, section 10](CONCEPT.md#10-plan). **That file contains the full solution to Chapter 1**, and so do the files in `content/`.

## Run it

Requires Node.js 22.12 or newer.

```sh
npm install
npm run dev
```

Open <http://localhost:5173>. The page updates by itself whenever a file changes.

To open it on a phone in the same Wi-Fi, run `npm run dev -- --host` and use the "Network" address it prints.

| Command | Does |
|---|---|
| `npm run dev` | Development server with live updates |
| `npm run check` | Type check |
| `npm test` | Unit tests |
| `npm run build` | Production build in `dist/` |
| `npm run preview` | Serves the production build |

To start again as a first-time visitor, use **About > Delete everything** on the site. To see a second visit, open a record, then use **Disconnect**: the other active connection now repeats what you did. A break of 30 minutes has the same effect.

## Structure

```
content/records/   story records, one Markdown file each
src/views/         screens
src/lib/           station log, visits, routes, clock, silence timer, sound, corridor shader
src/styles/        theme values and shared styles
tools/records.ts   turns records into modules, and fails the build on a broken one
tests/             unit tests
```

Built with Svelte 5, TypeScript, Vite and Tailwind CSS 4.

## Write a record

Add `content/records/<four digits>.md`. It is then available at `#/archive/<four digits>`.

```markdown
---
id: 0017
title: Personnel report
fields:
  Name: Ilse Maren
---

Ordinary Markdown. {{_14}} is a gap 14 characters wide,
and {{these words}} were filled in by the network.
```

## Deploy

`.github/workflows/deploy.yml` checks, tests and builds every push to `main`, then publishes it to GitHub Pages. The one-time setup of Pages and the domain is described in [CONCEPT.md, section 7](CONCEPT.md#address-no-signalchrihade).
