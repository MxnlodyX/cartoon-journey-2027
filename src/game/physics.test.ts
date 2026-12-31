import { expect, it } from "vitest";
import {
  Game,
  platforms,
  step,
  supports,
  hurdles,
  letterPosition,
  lava,
} from "./physics";
function start() {
  const g = new Game();
  g.enter("playing");
  return g;
}
function run(g: Game, seconds: number) {
  for (let i = 0; i < Math.round(seconds / step); i++) g.tick();
}
it("walks to the first edge and jumps the first gap", () => {
  const g = start();
  g.keys.add("KeyW");
  run(g, 0.4);
  g.jump();
  run(g, 0.65);
  g.clear();
  run(g, 0.3);
  expect(g.floor).toBe(1);
});
it("does not catch invisible star corners", () =>
  expect(supports(platforms[12], -2.6, -32.1)).toBe(false));
it("allows late jumps, prevents double jumps, and buffers before landing", () => {
  const g = start();
  g.z = -2.99;
  g.keys.add("KeyW");
  run(g, 0.07);
  g.jump();
  run(g, 0.2);
  g.jump();
  run(g, 0.05);
  expect(g.vy).toBeCloseTo(3.5);
  g.clear();
  run(g, 0.56);
  g.jump();
  run(g, 0.12);
  expect(g.vy).toBeGreaterThan(6);
});

it("crosses all islands with continuous movement, recovers checkpoints and replays the ending", () => {
  const g = start();
  for (const [i, p] of platforms.entries()) {
    if (i === 0) continue;
    if (platforms[i - 1].checkpoint !== undefined && i > 1) {
      const saved = g.checkpoint;
      g.keys.add("ArrowRight");
      run(g, 1.8);
      expect(g.floor).toBe(saved);
    }
    const dx = p.x - g.x,
      dz = p.z - g.z,
      len = Math.hypot(dx, dz);
    g.stick = { x: dx / len, z: dz / len };
    const takeoff = platforms[i - 1];
    const runup = (dx === 0 ? takeoff.d : takeoff.w) / 2 - 0.25;
    const walk = Math.min(runup, Math.max(0, len - 4.12)) / 4.8;
    run(g, walk);
    expect(g.floor).toBe(i - 1);
    g.jump();
    run(g, len / 4.8 - walk);
    g.clear();
    run(g, 0.26);
    expect(g.floor, "target " + i).toBe(i);
    expect(g.y).toBe(p.y);
  }
  expect(g.stage).toBe(2);
  expect(g.phase).toBe("cinematic");
  run(g, 14);
  expect(g.phase).toBe("cinematic");
  run(g, 1.1);
  expect(g.phase).toBe("envelopeReady");
  g.open();
  expect(g.phase).toBe("envelopeReady");
  g.keys.add("KeyD");
  g.keys.add("KeyS");
  run(g, 0.58);
  expect(g.nearLetter).toBe(true);
  g.open();
  expect(g.phase).toBe("letterOpen");
  g.enter("finished");
  g.keys.add("KeyW");
  g.keys.add("KeyA");
  run(g, 0.59);
  expect(g.phase).toBe("finished");
  g.enter("cinematic");
  run(g, 15.1);
  expect(g.phase).toBe("envelopeReady");
  g.enter("title");
  g.enter("playing");
  expect([g.stage, g.floor, g.z]).toEqual([0, 0, 0]);
});

it("resets to the checkpoint when walking into each striped rail", () => {
  for (const h of hurdles) {
    const g = start();
    g.checkpoint = platforms.reduce(
      (last, p, i) => (p.checkpoint !== undefined && p.z > h.z ? i : last),
      0,
    );
    g.x = h.x;
    g.z = h.z + 1;
    g.keys.add("KeyW");
    run(g, 0.3);
    expect(g.floor).toBe(g.checkpoint);
  }
});
it("only offers the letter on the right and pauses movement while reading", () => {
  const g = start();
  g.enter("cinematic");
  g.enter("envelopeReady");
  g.keys.add("KeyA");
  g.keys.add("KeyS");
  run(g, 0.59);
  expect(g.z).toBeCloseTo(letterPosition.z, 1);
  expect(g.nearLetter).toBe(false);
  g.open();
  expect(g.phase).toBe("envelopeReady");
  g.clear();
  g.keys.add("KeyD");
  run(g, 0.83);
  g.open();
  expect(g.phase).toBe("letterOpen");
  const x = g.x;
  g.keys.add("KeyA");
  run(g, 1);
  expect(g.x).toBe(x);
});

it("resets on the lava surface, not at the regular fall limit", () => {
  const g = start();
  g.checkpoint = 5;
  g.x = lava.x;
  g.z = lava.z;
  g.y = lava.y + 0.005;
  g.vy = -1;
  g.floor = -1;
  g.tick();
  expect([g.floor, g.x, g.y, g.z]).toEqual([5, 7.8, 1.55, -14.4]);
});
it("does not land inside a high pillar or catch its underside", () => {
  const g = start();
  g.x = 4;
  g.z = -19.5;
  g.y = 0.2;
  g.floor = -1;
  g.vy = 1;
  run(g, 0.14);
  expect(g.floor).toBe(-1);
});
