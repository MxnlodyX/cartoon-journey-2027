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
      // Each leg follows one axis. Release movement above the landing
      // and allow the longer downhill jumps time to settle.
      const code = dx === 0 ? "KeyW" : dx > 0 ? "KeyD" : "KeyA";
      const full = Math.round(Math.hypot(dx, p.z - prev.z) * 25);
      const runway = (dx === 0 ? prev.d : prev.w) / 2 - 0.25;
      const lead = Math.min(Math.floor(runway * 25), Math.max(0, full - 103));
      for (let n = 0; n < full; n++) {
        const keys = [];
        if (n === 0) keys.push(key(code, true));
        if (n === lead) keys.push(key("Space", true), key("Space", false));
        action(...keys);
      }
      action(key(code, false));
      wait(31);
      action(() => landed.push(window.current.floor));
    }
    // Stop at the center of each gift. Waiting on DOM paint to release
    // the keys can carry Cartoon past a prompt on slow WebGL machines.
    window.walk = (ticks, codes) => {
      action(...codes.map((code) => key(code, true)));
      wait(ticks - 1);
      action(...codes.map((code) => key(code, false)));
    };
    window.landed = landed;
    Game.prototype.tick = function (dt) {
      window.current = this;
      for (const fn of queue.shift() || []) fn();
      original.call(this, dt);
    };
  });
  await page.waitForFunction(() => window.landed.length === 18, null, {
    timeout: 300000,
  });
  const path = await page.evaluate(() => window.landed);
  console.log("Landings", path);
  assert.deepEqual(
    path,
    Array.from({ length: 18 }, (_, i) => i + 1),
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
  await page.evaluate(() => window.walk(71, ["KeyD", "KeyS"]));
  await page.waitForFunction(
    () => window.current.speed === 0 && window.current.gift === "letter",
  );
  await click("Open the Letter");
  await page.getByText("ดูแลตัวเองดี ๆ นะ").waitFor();
  const leaveLetter = async () => {
    await click("Close letter");
    await phase("finished");
    // The replay buttons appear between the two gifts.
    await page.evaluate(() => window.walk(50, ["KeyA"]));
    await page.waitForFunction(
      () => window.current.speed === 0 && !window.current.gift,
    );
  };
  await leaveLetter();
  await click("Watch fireworks again");
  await click("Skip");
  await phase("envelopeReady");
  await page.evaluate(() => window.walk(71, ["KeyD", "KeyS"]));
  await page.waitForFunction(
    () => window.current.speed === 0 && window.current.gift === "letter",
  );
  await click("Open the Letter");
  await click("Close letter");
  await phase("finished");
  await page.evaluate(() => window.walk(100, ["KeyA"]));
  await page.waitForFunction(
    () => window.current.speed === 0 && window.current.gift === "ticket",
  );
  await click("Open café ticket");
  await phase("ticketOpen");
  const file = page.waitForEvent("download");
  await click("Save PNG");
  await (await file).saveAs("test-results/coupon.png");
  await page.screenshot({ path: "test-results/ticket.png" });
  await click("Close ticket");
  await page.evaluate(() => window.walk(100, ["KeyD"]));
  await page.waitForFunction(
    () => window.current.speed === 0 && window.current.gift === "letter",
  );
  await click("Open the Letter");
  await leaveLetter();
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
