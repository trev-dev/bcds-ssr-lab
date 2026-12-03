// End-to-end checks for both design system entries.
//
//   npm run build:all && npm run e2e
//
// Starts `next start` for each entry, then checks every route with JavaScript
// disabled (is the server HTML styled?) and enabled (does it hydrate cleanly,
// and do the interactive components work?). Screenshots go to e2e/screenshots.
import { spawn } from "node:child_process";
import { mkdirSync } from "node:fs";
import { chromium } from "playwright";

const entries = [
  { name: "ssr", port: 3400, script: "start" },
  { name: "default", port: 3401, script: "start:default" },
];
const routes = ["/", "/server", "/forms", "/overlays", "/feedback", "/content", "/streaming"];
const shots = new URL("./screenshots/", import.meta.url).pathname;
mkdirSync(shots, { recursive: true });

const results = [];
function record(entry, check, ok, detail = "") {
  results.push({ entry, check, ok, detail });
}

async function waitForServer(port) {
  for (let i = 0; i < 60; i++) {
    try {
      const res = await fetch(`http://localhost:${port}/`);
      if (res.ok) return;
    } catch {}
    await new Promise((r) => setTimeout(r, 500));
  }
  throw new Error(`Server on ${port} didn't start`);
}

// Values the design system stylesheet sets. Without it, the header has a
// transparent background and the skip link is in view.
async function styleProbe(page) {
  return page.evaluate(() => {
    const header = document.querySelector(".bcds-header");
    const skip = document.querySelector(".bcds-header--skiplinks a");
    const logo = document.querySelector("svg#bcgov-logo-header");
    const footer = document.querySelector(".bcds-footer");
    return {
      headerBg: header && getComputedStyle(header).backgroundColor,
      skipLeft: skip && Math.round(skip.getBoundingClientRect().left),
      logoHeight: logo && Math.round(logo.getBoundingClientRect().height),
      footerBg: footer && getComputedStyle(footer).backgroundColor,
    };
  });
}

function isStyled(p) {
  return p.headerBg === "rgb(255, 255, 255)" && p.skipLeft < 0 && p.logoHeight < 100;
}

async function checkEntry(browser, { name, port }) {
  const base = `http://localhost:${port}`;

  // 1. Server HTML, no JavaScript
  const noJs = await browser.newContext({ javaScriptEnabled: false, viewport: { width: 1200, height: 900 } });
  for (const route of routes) {
    const page = await noJs.newPage();
    await page.goto(base + route, { waitUntil: "load" });
    const probe = await styleProbe(page);
    await page.screenshot({ path: `${shots}${name}${route.replace(/\//g, "_") || "_"}-nojs.png` });
    record(name, `no-JS styled ${route}`, isStyled(probe), JSON.stringify(probe));
    await page.close();
  }
  await noJs.close();

  // 2. Hydration: no console errors on any route
  const ctx = await browser.newContext({ viewport: { width: 1200, height: 900 } });
  for (const route of routes) {
    const page = await ctx.newPage();
    const errors = [];
    page.on("pageerror", (e) => errors.push(e.message));
    page.on("console", (m) => (m.type() === "error" || /hydrat/i.test(m.text())) && errors.push(m.text()));
    await page.goto(base + route, { waitUntil: "networkidle" });
    await page.screenshot({ path: `${shots}${name}${route.replace(/\//g, "_") || "_"}-js.png`, fullPage: true });
    record(name, `hydrates cleanly ${route}`, errors.length === 0, errors.join(" | ").slice(0, 300));
    record(name, `styled after hydration ${route}`, isStyled(await styleProbe(page)));
    await page.close();
  }

  const page = await ctx.newPage();
  const step = async (check, fn) => {
    try {
      const detail = await fn();
      record(name, check, true, detail ?? "");
    } catch (e) {
      record(name, check, false, String(e.message).split("\n")[0]);
    }
  };

  // 3. Skip link
  // The Header renders the logo link before the skip links, so the skip link
  // is the second Tab stop.
  await step("skip link: reachable by Tab, visible on focus, moves focus", async () => {
    await page.goto(base + "/", { waitUntil: "networkidle" });
    let focused;
    let presses = 0;
    while (presses < 5) {
      await page.keyboard.press("Tab");
      presses++;
      focused = await page.evaluate(() => ({
        text: document.activeElement?.textContent,
        left: document.activeElement?.getBoundingClientRect().left,
      }));
      if (focused.text === "Skip to main content") break;
    }
    if (focused.text !== "Skip to main content") throw new Error("skip link not reached in 5 Tabs");
    if (focused.left < 0) throw new Error("skip link not visible on focus");
    await page.keyboard.press("Enter");
    if (!page.url().endsWith("#main-content")) throw new Error(`url ${page.url()}`);
    return `Tab stop #${presses}`;
  });

  // 4. Forms + server action
  await step("forms: required fields block empty submit", async () => {
    await page.goto(base + "/forms", { waitUntil: "networkidle" });
    await page.getByTestId("submit").click();
    await page.waitForTimeout(700);
    if (await page.getByTestId("result").count()) throw new Error("form submitted while empty");
  });
  await step("forms: server action echoes values", async () => {
    await page.getByLabel("Full name").fill("Ada Lovelace");
    await page.getByLabel("Email").first().fill("ada@example.com");
    await page.getByRole("button", { name: /Ministry/ }).click();
    await page.getByRole("option", { name: "Finance" }).click();
    await page.locator(".bcds-react-aria-Checkbox--Label", { hasText: "Accessibility" }).click();
    await page.getByTestId("submit").click();
    const text = await page.getByTestId("result").textContent({ timeout: 5000 });
    for (const expected of ["Ada Lovelace", "ada@example.com", "fin", "a11y"]) {
      if (!text.includes(expected)) throw new Error(`missing ${expected} in ${text}`);
    }
  });

  // 5. Overlays
  await step("overlays: alert dialog opens styled and confirms", async () => {
    await page.goto(base + "/overlays", { waitUntil: "networkidle" });
    await page.getByTestId("open-warning").click();
    // The design system's AlertDialog uses role="dialog", not "alertdialog".
    const dialog = page.getByRole("dialog");
    await dialog.waitFor();
    const styles = await page.locator(".bcds-react-aria-Modal").evaluate((el) => ({
      bg: getComputedStyle(el).backgroundColor,
      overlay: getComputedStyle(el.parentElement).backgroundColor,
    }));
    if (styles.bg !== "rgb(255, 255, 255)" || styles.overlay === "rgba(0, 0, 0, 0)") {
      throw new Error(`modal unstyled ${JSON.stringify(styles)}`);
    }
    await dialog.getByRole("button", { name: "Continue" }).click();
    await page.getByText("Last action: warning confirmed").waitFor({ timeout: 3000 });
  });
  await step("overlays: form dialog closes with Escape and restores focus", async () => {
    await page.goto(base + "/overlays", { waitUntil: "networkidle" });
    await page.getByTestId("open-form-dialog").click();
    await page.getByRole("dialog").waitFor();
    await page.keyboard.press("Escape");
    await page.getByRole("dialog").waitFor({ state: "detached", timeout: 3000 });
    const focused = await page.evaluate(() => document.activeElement?.getAttribute("data-testid"));
    if (focused !== "open-form-dialog") throw new Error(`focus on ${focused}`);
  });
  await step("overlays: menu action", async () => {
    await page.goto(base + "/overlays", { waitUntil: "networkidle" });
    await page.getByTestId("open-menu").click();
    await page.getByRole("menuitem", { name: /Edit/ }).click();
    await page.getByText("Last action: menu: edit").waitFor({ timeout: 3000 });
  });
  await step("overlays: select popover is styled", async () => {
    await page.goto(base + "/overlays", { waitUntil: "networkidle" });
    await page.getByRole("button", { name: /Single select/ }).click();
    const listbox = page.getByRole("listbox");
    await listbox.waitFor({ timeout: 3000 });
    const shadow = await page.locator(".bcds-react-aria-Select--Popover").evaluate((el) => getComputedStyle(el).boxShadow);
    if (shadow === "none") throw new Error("popover unstyled");
    await page.getByRole("option", { name: /Banana/ }).click();
  });
  await step("overlays: tooltip on hover", async () => {
    await page.getByTestId("tooltip-bottom").hover();
    const tip = page.getByRole("tooltip");
    await tip.waitFor({ timeout: 3000 });
    return await tip.textContent();
  });

  // 6. Feedback
  await step("feedback: close banner and remove tag", async () => {
    await page.goto(base + "/feedback", { waitUntil: "networkidle" });
    await page.getByRole("button", { name: /Restore banners \(5\/5\)/ }).waitFor();
    await page.locator(".bcds-Alert-Banner").first().getByRole("button").click();
    await page.getByRole("button", { name: /Restore banners \(4\/5\)/ }).waitFor({ timeout: 3000 });
    const before = await page.getByRole("row").count();
    await page.getByRole("button", { name: /Remove/ }).first().click();
    const after = await page.getByRole("row").count();
    if (after !== before - 1) throw new Error(`tags ${before} -> ${after}`);
  });
  await step("feedback: accordion toggles", async () => {
    await page.goto(base + "/feedback", { waitUntil: "networkidle" });
    const trigger = page.getByRole("button", { name: "First accordion" });
    await trigger.click();
    if ((await trigger.getAttribute("aria-expanded")) !== "true") throw new Error("not expanded");
  });

  // 7. Streaming
  await step("streaming: late sections arrive styled", async () => {
    await page.goto(base + "/streaming", { waitUntil: "commit" });
    const late = page.getByTestId("streamed-2500");
    await late.waitFor({ timeout: 8000 });
    const border = await late.locator(".bcds-Inline-Alert").evaluate((el) => getComputedStyle(el).borderLeftWidth);
    if (border === "0px") throw new Error("streamed InlineAlert unstyled");
    return `border-left ${border}`;
  });

  // 8. Client-side navigation keeps styles
  await step("client navigation keeps styles", async () => {
    await page.goto(base + "/", { waitUntil: "networkidle" });
    for (const label of ["Forms", "Overlays", "Content", "Server only"]) {
      await page.getByRole("navigation", { name: "Lab pages" }).getByRole("link", { name: label }).click();
      await page.waitForLoadState("networkidle");
      if (!isStyled(await styleProbe(page))) throw new Error(`unstyled after navigating to ${label}`);
    }
  });

  await ctx.close();
}

const servers = entries.map((e) =>
  spawn("npm", ["run", e.script], { cwd: new URL("..", import.meta.url).pathname, stdio: "ignore", detached: true }),
);
let exitCode = 0;
try {
  await Promise.all(entries.map((e) => waitForServer(e.port)));
  const browser = await chromium.launch();
  for (const entry of entries) await checkEntry(browser, entry);
  await browser.close();
} finally {
  for (const s of servers) {
    try {
      process.kill(-s.pid);
    } catch {}
  }
}

// The default entry is expected to be unstyled without JavaScript: that's the bug.
const expectedFailure = (r) => r.entry === "default" && r.check.startsWith("no-JS styled");
for (const r of results) {
  const mark = r.ok ? "PASS" : expectedFailure(r) ? "XFAIL" : "FAIL";
  if (mark === "FAIL") exitCode = 1;
  console.log(`${mark.padEnd(5)} [${r.entry}] ${r.check}${r.detail && mark !== "PASS" ? `  — ${r.detail}` : ""}`);
}
const unexpectedPass = results.filter((r) => r.ok && expectedFailure(r));
if (unexpectedPass.length) console.log(`Note: ${unexpectedPass.length} default-entry no-JS checks passed unexpectedly`);
console.log(`\n${results.filter((r) => r.ok).length}/${results.length} passed. Screenshots in ${shots}`);
process.exit(exitCode);
