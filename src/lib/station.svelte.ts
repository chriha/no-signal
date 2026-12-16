import { emptyLog, parseLog, readLog, serialiseLog, STORAGE_KEY, type Settings } from "./log";
import { nextToFill } from "./records";
import { isLinked, type Ending } from "./story";
import { arrive, connectedVisits, isOpen, type Place } from "./visits";

const SAVE_EVERY_SECONDS = 5;

const reducedMotion = () => matchMedia("(prefers-reduced-motion: reduce)").matches;

// Storage can be blocked entirely. The site then works, and forgets.
function read(): string | null {
  try {
    return localStorage.getItem(STORAGE_KEY);
  } catch {
    return null;
  }
}

export const log = $state(parseLog(read(), reducedMotion()));

function save() {
  try {
    localStorage.setItem(STORAGE_KEY, serialiseLog(log));
  } catch {
    // See read().
  }
}

/** Where the visitor is now. The about page is outside the story, so it is nowhere. */
let here: Place | undefined;

// Until the visitor has connected there is no visit to save.
const saveVisit = () => {
  if (connectedVisits(log.visits).length) save();
};

/** Between two visits, the network fills one gap in a record that was read before. */
function fillGap() {
  const visit = log.visits.at(-1)!;
  if (visit.number === 1 || visit.filled !== undefined) return;
  visit.filled = nextToFill(log.discovered, log.filled) ?? "";
  if (!visit.filled) return;
  const version = log.filled[visit.filled] ?? 0;
  log.seen[visit.filled] ??= version;
  log.filled[visit.filled] = version + 1;
}

export function goTo(place: Place | undefined) {
  here = place;
  if (!place) return;
  log.visits = arrive(log.visits, place, Date.now());
  if (place !== "home") fillGap();
  saveVisit();
}

/** Ends the visit. The next one begins in the corridor, right away. */
export function disconnect() {
  const visit = log.visits.at(-1);
  if (visit) visit.closed = true;
  goTo("home");
}

/** The network has spoken. It does so once per visit. */
export function markSilence() {
  const visit = log.visits.at(-1);
  if (visit) visit.event = "silence";
  saveVisit();
}

export function discover(id: string) {
  if (log.discovered.includes(id)) return;
  log.discovered.push(id);
  save();
}

/** Remembers how a record looked when it was first read. */
export function markSeen(id: string, version: number) {
  if (log.seen[id] !== undefined) return;
  log.seen[id] = version;
  save();
}

export function link(pair: [string, string]) {
  if (isLinked(log.links, pair)) return;
  log.links.push(pair);
  save();
}

/** The final choice. It is made once. */
export function end(ending: Ending) {
  if (log.ending) return;
  log.ending = ending;
  save();
}

export function updateSettings(change: Partial<Settings>) {
  Object.assign(log.settings, change);
  save();
}

export const exportLog = () => serialiseLog(log, 2);

/** Replaces the log with an exported one. Returns false if the text is not a station file. */
export function importLog(raw: string): boolean {
  const imported = readLog(raw, reducedMotion());
  if (!imported) return false;
  Object.assign(log, imported);
  save();
  return true;
}

export function deleteEverything() {
  Object.assign(log, emptyLog(reducedMotion()));
  try {
    localStorage.removeItem(STORAGE_KEY);
  } catch {
    // See read().
  }
}

let unsaved = 0;

setInterval(() => {
  if (!here || document.hidden) return;
  const visit = log.visits.at(-1);
  // The device slept, or another tab ended the visit.
  if (!isOpen(visit, Date.now())) return goTo(here);
  visit.path.at(-1)!.seconds += 1;
  visit.end = new Date().toISOString();
  if (++unsaved < SAVE_EVERY_SECONDS) return;
  unsaved = 0;
  saveVisit();
}, 1000);

document.addEventListener("visibilitychange", () => {
  if (document.hidden) saveVisit();
  else goTo(here);
});

// Another tab changed or deleted the log. Without this, this tab would write its old copy back.
addEventListener("storage", ({ key, newValue }) => {
  if (key === STORAGE_KEY || key === null) Object.assign(log, parseLog(newValue, reducedMotion()));
});
