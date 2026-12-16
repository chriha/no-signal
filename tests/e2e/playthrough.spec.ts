import { expect, test, type Page } from "@playwright/test";

/**
 * Plays Chapter 1 from a blank browser to each of its endings, using only what
 * a visitor can see. The clock is simulated, so silence takes no time.
 */
const errors: string[] = [];

test.beforeEach(async ({ page }) => {
  errors.length = 0;
  page.on("pageerror", (error) => errors.push(error.message));
  await page.clock.install({ time: new Date("2026-12-16T21:00:00+01:00") });
  await page.goto("./");
});

test.afterEach(() => expect(errors).toEqual([]));

const go = (page: Page, section: string) =>
  page.getByRole("navigation", { name: "Sections" }).getByRole("link", { name: section }).click();
const button = (page: Page, name: string) => page.getByRole("button", { name, exact: true });
const heading = (page: Page, name: string) => page.getByRole("heading", { level: 1, name });

async function connect(page: Page) {
  await button(page, "ESTABLISH CONNECTION").click();
  const notice = button(page, "Connect");
  if (await notice.isVisible()) await notice.click();
  await page.clock.runFor(9000);
}

async function compare(page: Page, a: string, b: string) {
  for (const id of [a, b]) await page.getByRole("button", { name: new RegExp(`^${id}`) }).click();
  await button(page, "Compare").click();
}

/** Everything up to the final question. */
async function playToTheQuestion(page: Page) {
  await connect(page);
  await expect(heading(page, "Personnel report")).toBeVisible();
  await expect(page.getByText("3170 kHz")).toBeVisible();

  await go(page, "Receiver");
  await page.getByRole("slider").fill("3160");
  await button(page, "Up 10 kHz").click();
  await button(page, "Play recording").click();
  await page.clock.runFor(60_000);
  await expect(page.getByText("signing off")).toBeVisible();
  await expect(page.getByText("Still here")).toBeHidden();
  await page.clock.runFor(40_000);
  await expect(page.getByText("Zero zero four two.", { exact: true })).toBeVisible();

  await go(page, "Archive");
  await page.getByLabel("Open a file by its number").fill("0042");
  await button(page, "Open").click();
  await button(page, "By time sent").click();
  const lines = await page.locator("ol li", { hasText: "KOLL" }).locator("p").allInnerTexts();
  const passphrase = lines.map((line) => /^\w+/.exec(line)![0]).join(" ");

  await page.getByRole("link", { name: "0051" }).click();
  await page.getByLabel("Passphrase").fill("wrong");
  await button(page, "Open").click();
  await expect(page.getByText("Not accepted")).toBeVisible();
  await page.getByLabel("Passphrase").fill(passphrase);
  await button(page, "Open").click();
  await expect(heading(page, "Shutdown order")).toBeVisible();

  await go(page, "Inbox");
  await expect(page.getByText("No channel is open")).toBeVisible();
  await go(page, "Incidents");
  await compare(page, "0017", "0051");
  await expect(page.getByText("not yet a contradiction")).toBeVisible();
  await compare(page, "0051", "0042");
  await page.getByRole("link", { name: "Inbox", exact: true }).click();

  await expect(page.getByText("You opened the personnel report first.")).toBeVisible();
  await button(page, "Reply").click();
  await expect(page.getByText("Is anyone there?")).toBeVisible();
}

/** All endings lead here: Feed 07, then the next visit in the log, then the Void. */
async function seeTheEnd(page: Page) {
  await page.getByRole("link", { name: "Observatory" }).last().click();
  await expect(page.getByText("0051 Shutdown order")).toBeVisible();
  await page.getByRole("link", { name: "station log" }).first().click();
  await expect(page.getByRole("heading", { name: "17 December 2026" })).toBeVisible();
  await expect(page.getByText("03:17, connected")).toBeVisible();
  await expect(page.getByText("End of Chapter 1")).toBeVisible();

  await go(page, "Void");
  await expect(heading(page, "NODE 07")).toBeVisible();
  await page.clock.runFor(43_000);
  await expect(page.getByText("We answered for you")).toBeVisible();
}

test("ending: answer", async ({ page }) => {
  await playToTheQuestion(page);
  await page.getByLabel("Is anyone there?").fill("Yes. Who is this?");
  await button(page, "Send").click();
  await expect(page.getByText("We already had that.")).toBeVisible();
  // The reply carries an earlier time than the words it replies to.
  const times = await page.getByText(/^\d\d:\d\d:\d\d (NETWORK|YOU)$/).allInnerTexts();
  expect(times.map((time) => time.slice(9))).toEqual(["NETWORK", "YOU"]);
  expect(times[0]! < times[1]!).toBe(true);
  await seeTheEnd(page);
});

test("ending: silence", async ({ page }) => {
  await playToTheQuestion(page);
  await page.getByLabel("Is anyone there?").fill("no");
  await page.clock.runFor(41_000);
  await expect(page.getByLabel("Is anyone there?")).toHaveValue("no");
  await page.clock.runFor(15_000);
  await expect(page.getByText("no, but I can stay a little longer.")).toBeVisible();
  await expect(page.getByText("what you would have said")).toBeVisible();
  await seeTheEnd(page);
});

test("ending: terminate", async ({ page }) => {
  await playToTheQuestion(page);
  await button(page, "Terminate the station").click();
  await button(page, "Close Station 07").click();
  await expect(page.getByText("We will keep the line for you.")).toBeVisible();
  await seeTheEnd(page);
  await page.getByRole("link", { name: "Disconnect" }).click();
  await expect(page.getByText("07 closed")).toBeVisible();
  await expect(page.getByText("ACTIVE CONNECTIONS 2")).toBeVisible();
});

test("the second visit repeats the first, and a file has changed", async ({ page }) => {
  await connect(page);
  await expect(page.getByText("(missing)")).toHaveCount(2);
  await page.clock.runFor(20_000);
  await page.getByRole("link", { name: "Disconnect" }).click();
  await expect(page.getByText("CORRIDOR / waiting")).toBeVisible();
  await page.clock.runFor(12_000);
  await expect(page.getByText("ARCHIVE / 0017 / reading")).toBeVisible();

  await connect(page);
  await expect(page.getByText("completed")).toBeVisible();
  await page.getByRole("link", { name: /0017/ }).click();
  await expect(page.getByText("she stopped needing it")).toBeVisible();
  await button(page, "As you first read it").click();
  await expect(page.getByText("she stopped needing it")).toBeHidden();
  await expect(page.getByText("(missing)")).toHaveCount(2);
});

test("live events apply to everyone", async ({ page }) => {
  const start = "2026-12-16T00:00:00Z";
  await page.route("**/network.json", (route) =>
    route.fulfill({
      json: {
        transmissions: [{ id: "x", from: "STATION 02", text: "It is my turn now.", start }],
        stations: [{ station: "05", status: "answering", start }],
        files: [{ id: "0017", filled: 2, start }],
      },
    }),
  );
  await page.reload();
  await expect(page.getByText("05 answering")).toBeVisible();
  await connect(page);
  await expect(page.getByText("but hers, except yours")).toBeVisible();
  await go(page, "Inbox");
  await expect(page.getByText("It is my turn now.")).toBeVisible();
});
