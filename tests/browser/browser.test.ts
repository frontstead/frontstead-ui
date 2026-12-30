import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";
import { mkdir, readFile, rm } from "node:fs/promises";
import { createRequire } from "node:module";
import { after, before, test } from "node:test";
import { fileURLToPath } from "node:url";

import { build } from "esbuild";
import { chromium, type Browser } from "playwright";

import { compileDefaultThemeCss, compileThemeCss } from "../../src/theme";

const root = fileURLToPath(new URL("../..", import.meta.url));
const require = createRequire(import.meta.url);
const themes = {
  default: compileDefaultThemeCss(),
  "light accent": compileThemeCss({ palette: { primary: "#1f5c3d", accent: "#c2a878" } }),
  "dark accent": compileThemeCss({ palette: { primary: "#56664e", accent: "#8a5a3c" } }),
};

let browser: Browser;
let css: string;
let script: string;
let axe: string;

before(async () => {
  const output = `${root}.tmp/browser/output.css`;
  await mkdir(`${root}.tmp/browser`, { recursive: true });
  const tailwind = spawnSync(
    process.execPath,
    [`${root}node_modules/@tailwindcss/cli/dist/index.mjs`, "-i", "tests/browser/fixture.css", "-o", output],
    { cwd: root, encoding: "utf8" },
  );
  assert.equal(tailwind.status, 0, tailwind.stderr);
  css = await readFile(output, "utf8");
  const bundle = await build({
    entryPoints: [`${root}tests/browser/fixture.tsx`],
    bundle: true,
    write: false,
    jsx: "automatic",
    define: { "process.env.NODE_ENV": '"production"' },
  });
  script = bundle.outputFiles[0].text;
  axe = await readFile(require.resolve("axe-core/axe.min.js"), "utf8");
  browser = await chromium.launch();
});

after(async () => {
  await browser?.close();
  await rm(`${root}.tmp/browser`, { recursive: true, force: true });
});

async function open(theme: keyof typeof themes = "default", mode = "light", width = 1100) {
  const page = await browser.newPage({ viewport: { width, height: 800 } });
  await page.setContent(
    `<!doctype html><html lang="en" class="${mode}"><head><title>Fixture</title><style>${css}\n${themes[theme]}</style></head><body><div id="root"></div></body></html>`,
  );
  await page.addScriptTag({ content: script });
  await page.waitForSelector("#open-alert");
  return page;
}

for (const theme of Object.keys(themes) as (keyof typeof themes)[]) {
  for (const mode of ["light", "dark"]) {
    test(`components pass WCAG AA with the ${theme} theme in ${mode} mode`, async () => {
      const page = await open(theme, mode);
      await page.addScriptTag({ content: axe });
      const violations = await page.evaluate(async () => {
        const { axe } = window as unknown as { axe: typeof import("axe-core") };
        const result = await axe.run(document, { runOnly: ["wcag2a", "wcag2aa", "wcag21a", "wcag21aa", "wcag22aa"] });
        return result.violations.flatMap(({ id, nodes }) =>
          nodes
            // axe reads "16" as absent from "December 16th", so ignore this rule on calendar days only.
            .filter((node) => id !== "label-content-name-mismatch" || !document.querySelector(node.target.join(" "))?.closest("[data-day]"))
            .map((node) => `${id}: ${node.html.slice(0, 160)} ${node.any[0]?.message ?? ""}`),
        );
      });
      assert.deepEqual(violations, []);
      await page.close();
    });
  }
}

test("tall dialogs stay on screen and scroll to their last action", async () => {
  const page = await open();
  for (const [trigger, slot] of [["#open-dialog", "dialog-content"], ["#open-alert", "alert-dialog-content"]]) {
    await page.click(trigger);
    const content = page.locator(`[data-slot=${slot}]`);
    await content.evaluate((element) => Promise.all(element.getAnimations().map((animation) => animation.finished)));
    const box = await content.boundingBox();
    assert.ok(box && box.y >= 0 && box.y + box.height <= 800, JSON.stringify(box));
    assert.ok(await content.evaluate((element) => {
      element.scrollTop = element.scrollHeight;
      return element.lastElementChild !== null && element.scrollTop > 0;
    }));
    await page.keyboard.press("Escape");
    await content.waitFor({ state: "detached" });
  }
  await page.close();
});

test("disabled links cannot be clicked or tabbed to", async () => {
  const page = await open();
  const link = page.locator("#disabled-link");
  assert.equal(await link.getAttribute("aria-disabled"), "true");
  assert.equal(await link.evaluate((element) => (element as HTMLElement).tabIndex), -1);
  await link.click({ force: true });
  assert.equal(await page.evaluate(() => location.hash), "");
  await page.click("#link");
  assert.equal(await page.evaluate(() => location.hash), "#target");
  await page.close();
});

test("button icons do not move on hover", async () => {
  const page = await open();
  await page.hover("#icon");
  await page.waitForTimeout(200);
  assert.equal(await page.locator("#icon svg").evaluate((icon) => getComputedStyle(icon).translate), "none");
  await page.close();
});

test("single-line controls share a height, and text fields avoid iOS zoom on phones", async () => {
  const page = await open("default", "light", 390);
  const controls = await page.locator("[data-control]").evaluateAll((elements) =>
    elements.map((element) => ({
      tag: element.tagName,
      height: (element as HTMLElement).offsetHeight,
      font: parseFloat(getComputedStyle(element).fontSize),
    })),
  );
  assert.equal(controls.length, 4);
  assert.deepEqual([...new Set(controls.map(({ height }) => height))], [32]);
  for (const { tag, font } of controls) if (tag !== "BUTTON") assert.ok(font >= 16, `${tag} is ${font}px`);
  await page.close();
});

test("calendar arrows sit on the month row, inside the calendar's padding", async () => {
  const page = await open();
  const calendar = page.locator("#calendars .rdp-root").first();
  const frame = await calendar.boundingBox();
  const caption = await calendar.getByRole("status").boundingBox();
  const previous = await calendar.getByRole("button", { name: "Go to the Previous Month" }).boundingBox();
  const next = await calendar.getByRole("button", { name: "Go to the Next Month" }).boundingBox();
  assert.ok(frame && caption && previous && next);
  const middle = (box: { y: number; height: number }) => box.y + box.height / 2;
  assert.ok(Math.abs(middle(previous) - middle(caption)) <= 1);
  assert.ok(Math.abs(middle(next) - middle(caption)) <= 1);
  assert.equal(previous.x - frame.x, 12);
  assert.equal(frame.x + frame.width - (next.x + next.width), 12);
  await page.close();
});

test("calendar arrow keys move focus between days", async () => {
  const page = await open();
  const calendar = page.locator("#calendars .rdp-root").first();
  await calendar.locator('[data-day="2026-12-16"] button').focus();
  await page.keyboard.press("ArrowRight");
  assert.equal(await page.evaluate(() => document.activeElement?.closest("[data-day]")?.getAttribute("data-day")), "2026-12-17");
  await page.close();
});
