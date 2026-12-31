import { expect, it } from "vitest";
import { Game, platforms, step, supports, hurdles, giftZ } from "./physics";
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
  expect(supports(platforms[7], 0, -31)).toBe(false));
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
    const walk = Math.max(0, (len - 4.12) / 4.8);
    run(g, walk);
    g.jump();
    run(g, len / 4.8 - walk);
    g.clear();
    run(g, 0.12);
    expect(g.floor, "target " + i).toBe(i);
  }
  expect(g.stage).toBe(3);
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
  expect(g.gift).toBe("letter");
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
it("requires proximity to open the cafe ticket and freezes movement inside it", () => {
  const g = start();
  g.enter("cinematic");
  g.enter("envelopeReady");
  g.open();
  expect(g.phase).toBe("envelopeReady");
  g.keys.add("KeyA");
  g.keys.add("KeyS");
  run(g, 0.59);
  g.open();
  expect(g.phase).toBe("ticketOpen");
  expect(g.z).toBeCloseTo(giftZ, 1);
  const x = g.x;
  run(g, 1);
  expect(g.x).toBe(x);
  g.enter("finished");
  expect(g.gift).toBe("ticket");
});
