// Run against Vite's development server. Drive the regular keyboard handlers at
// simulation boundaries so that slow software WebGL cannot change jump timing.
import { chromium } from "@playwright/test";
import assert from "node:assert/strict";
const browser = await chromium.launch({
  executablePath: process.env.CHROMIUM_PATH,
  args: ["--enable-unsafe-swiftshader"],
});
const base = process.env.GAME_URL || "http://localhost:5173";
const errors = [];
const watch = (page) => {
  page.on("pageerror", (err) => errors.push(err.message));
  page.on("console", (msg) => {
    if (msg.type() === "error") errors.push(msg.text().slice(0, 450));
  });
};
try {
  const page = await browser.newPage({ viewport: { width: 720, height: 480 } });
  watch(page);
  await page.goto(base);
  const click = async (name) =>
    page.getByRole("button", { name, exact: true }).click();
  await click("Start Journey");
  for (let i = 0; i < 3; i++) await click("Next");
  await click("Begin the Journey");
  await page.evaluate(async () => {
    const { Game, platforms } = await import(
      performance
        .getEntriesByType("resource")
        .find((r) => new URL(r.name).pathname === "/src/game/physics.ts").name
    );
    const original = Game.prototype.tick;
    const queue = [];
    const key = (code, on) => () =>
      window.dispatchEvent(
        new KeyboardEvent(on ? "keydown" : "keyup", { code }),
      );
    const wait = (n) => {
      for (let i = 0; i < n; i++) queue.push([]);
    };
    const action = (...list) => queue.push(list);
    const landed = [];
    for (let i = 1; i < platforms.length; i++) {
      const prev = platforms[i - 1],
        p = platforms[i],
        dx = p.x - prev.x;
      const side = dx > 0 ? "KeyD" : "KeyA";
      const diag = Math.round(Math.abs(dx) * Math.SQRT2 * 25);
      const full = diag + Math.round((prev.z - p.z - Math.abs(dx)) * 25);
      const lead = Math.max(0, full - 103);
      for (let n = 0; n < full; n++) {
        const keys = [];
        if (!n) keys.push(key("KeyW", true));
        if (n === lead) keys.push(key("Space", true), key("Space", false));
        if (diag && n === full - diag) keys.push(key(side, true));
        action(...keys);
      }
      action(key("KeyW", false), key(side, false));
      wait(12);
      action(() => landed.push(window.current.floor));
    }
    window.landed = landed;
    Game.prototype.tick = function (dt) {
      window.current = this;
      for (const fn of queue.shift() || []) fn();
      original.call(this, dt);
    };
  });
  await page.waitForFunction(() => window.landed.length === 29, null, {
    timeout: 300000,
  });
  const path = await page.evaluate(() => window.landed);
  console.log("Landings", path);
  assert.deepEqual(
    path,
    Array.from({ length: 29 }, (_, i) => i + 1),
  );
  const phase = async (p) =>
    page.locator('main[data-phase="' + p + '"]').waitFor({ timeout: 120000 });
  await phase("cinematic");
  await page.getByText("Happy New Year 2027").waitFor({ timeout: 60000 });
  await page.waitForFunction(() => window.current.time > 5);
  await page.screenshot({ path: "test-results/fireworks.png" });
  await phase("envelopeReady");
  assert.equal(await page.getByText("Open the Letter").count(), 0);
  await page.screenshot({ path: "test-results/collect.png" });
  await page.keyboard.down("d");
  await page.keyboard.down("s");
  await page.getByText("Open the Letter").waitFor();
  await page.keyboard.up("d");
  await page.keyboard.up("s");
  await click("Open the Letter");
  await page.getByText("ดูแลตัวเองดี ๆ นะ").waitFor();
  await click("Watch fireworks again");
  await click("Skip");
  await phase("envelopeReady");
  await page.keyboard.down("d");
  await page.keyboard.down("s");
  await page.getByText("Open the Letter").waitFor();
  await page.keyboard.up("d");
  await page.keyboard.up("s");
  await click("Open the Letter");
  await click("Close letter");
  await phase("finished");
  await page.keyboard.down("a");
  await page.getByText("Open café ticket").waitFor();
  await page.keyboard.up("a");
  await click("Open café ticket");
  await phase("ticketOpen");
  const file = page.waitForEvent("download");
  await click("Save PNG");
  await (await file).saveAs("test-results/coupon.png");
  await page.screenshot({ path: "test-results/ticket.png" });
  await click("Close ticket");
  await page.keyboard.down("d");
  await page.getByText("Open the Letter").waitFor();
  await page.keyboard.up("d");
  await click("Open the Letter");
  await click("Replay journey");
  await phase("title");
  console.log(
    "Full keyboard route, timed ending, letter, close, skip and replay passed",
  );
  await page.close();
  const mobile = await browser.newPage({
    viewport: { width: 390, height: 844 },
    hasTouch: true,
    isMobile: true,
    reducedMotion: "reduce",
  });
  watch(mobile);
  await mobile.goto(base);
  await mobile.getByText("Rotate your phone").waitFor();
  await mobile.setViewportSize({ width: 844, height: 390 });
  await mobile.getByText("Rotate your phone").waitFor({ state: "hidden" });
  await mobile.getByText("Start Journey").tap();
  await mobile.getByText("Skip intro").tap();
  await mobile.locator(".pad").waitFor();
  assert.equal(await mobile.locator("main").getAttribute("class"), "reduced");
  await mobile.evaluate(async () => {
    const { Game } = await import(
      performance
        .getEntriesByType("resource")
        .find((r) => new URL(r.name).pathname === "/src/game/physics.ts").name
    );
    const tick = Game.prototype.tick;
    Game.prototype.tick = function (dt) {
      window.current = this;
      tick.call(this, dt);
    };
  });
  const session = await mobile.context().newCDPSession(mobile);
  const touch = (type, touchPoints) =>
    session.send("Input.dispatchTouchEvent", { type, touchPoints });
  const pad = await mobile.locator(".pad").boundingBox(),
    jump = await mobile.locator(".jump").boundingBox();
  const left = { x: pad.x + pad.width / 2, y: pad.y + 6, id: 1 };
  await touch("touchStart", [left]);
  await mobile.waitForFunction(() => window.current?.z < -1.8);
  await touch("touchStart", [left, { x: jump.x + 44, y: jump.y + 44, id: 2 }]);
  await mobile.waitForFunction(() => window.current.y > 0.3);
  await mobile.waitForFunction(() => window.current.z < -5);
  await touch("touchEnd", []);
  await mobile.waitForFunction(() => window.current.floor === 1);
  await touch("touchStart", [left]);
  await mobile.waitForFunction(() => window.current.y < -1);
  await touch("touchCancel", []);
  await mobile.waitForFunction(
    () => window.current.floor === 0 && window.current.z === 0,
  );
  console.log(
    "Portrait rotation prompt, landscape multitouch first jump, cancel, respawn and reduced motion passed",
  );
  await mobile.close();
  const fallback = await browser.newPage();
  watch(fallback);
  await fallback.addInitScript(() => {
    const get = HTMLCanvasElement.prototype.getContext;
    HTMLCanvasElement.prototype.getContext = function (type, ...args) {
      return type === "webgl2" ? null : get.call(this, type, ...args);
    };
  });
  await fallback.goto(base);
  await fallback.getByText("Open the Letter").click();
  await fallback.getByText("ดูแลตัวเองดี ๆ นะ").waitFor();
  console.log("WebGL fallback passed");
  assert.deepEqual(errors, []);
} finally {
  await browser.close();
}
