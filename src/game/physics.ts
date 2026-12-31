export type Platform = {
  x: number;
  y: number;
  z: number;
  w: number;
  d: number;
  kind: "garden" | "basalt" | "star";
  checkpoint?: number;
};
function island(
  x: number,
  z: number,
  y: number,
  w: number,
  d = w,
  checkpoint?: number,
  kind: Platform["kind"] = "garden",
): Platform {
  return { x, z, y, w, d, kind, checkpoint };
}
const star = (x: number, z: number, y: number) =>
  island(x, z, y, 3.4, 3.4, undefined, "star");
const rock = (x: number, z: number, y: number, w: number) =>
  island(x, z, y, w, w, undefined, "basalt");
export const hillZ = -49.3;
export const markerZ = hillZ - 1;
export const giftZ = hillZ + 1;
export const platforms = [
  // Climb a staircase, turn right across the canopy and drop to the lanterns.
  island(0, 0, 0, 6, 6, 0),
  island(0, -5.5, 0, 3),
  island(0, -9.4, 0.85, 2.8),
  island(3.9, -9.4, 1.7, 2.6),
  island(7.8, -9.4, 2.6, 2.55),
  island(7.8, -14.4, 1.55, 5.4, 5, 1),
  // Double back across the lava on alternating low and high basalt pillars.
  rock(7.8, -19.5, 0.35, 2.65),
  rock(4, -19.5, 1.35, 2.15),
  rock(0.2, -19.5, 0.2, 2.25),
  rock(-3.6, -19.5, 1.4, 2.3),
  rock(-3.6, -23.6, 0.45, 1.95),
  island(-3.6, -28.6, 0.3, 5.4, 5, 2),
  // Ascend the stars, descend to the hurdle bridge, then turn left for home.
  star(-3.6, -33.1, 1.35),
  star(0.2, -33.1, 2.5),
  star(4.1, -33.1, 1.25),
  island(4.1, -37.4, 0, 2.8, 4.5),
  island(4.1, -41.9, 0, 2.8, 4.5),
  island(0, -41.9, 0.75, 2.15, 3.2),
  island(0, hillZ, 0, 10, 8),
];
export const hurdles = [{ x: 4.1, z: -39.65, width: 2.8, height: 1.02 }];
export const lava = { x: 2.1, z: -21.5, y: -0.28, w: 19, d: 11 };
export function overLava(x: number, z: number) {
  return (
    Math.abs(x - lava.x) <= lava.w / 2 && Math.abs(z - lava.z) <= lava.d / 2
  );
}
export const starRadius = 1.24;
export function supports(p: Platform, x: number, z: number) {
  const dx = Math.abs(x - p.x),
    dz = Math.abs(z - p.z);
  return p.kind === "star"
    ? Math.hypot(dx, dz) <= starRadius
    : dx <= p.w / 2 && dz <= p.d / 2 && dx + dz <= (p.w + p.d) / 2 - 0.32;
}
export type Phase =
  | "title"
  | "intro"
  | "playing"
  | "cinematic"
  | "envelopeReady"
  | "ticketOpen"
  | "letterOpen"
  | "finished";
export const step = 1 / 120;
export class Game {
  phase: Phase = "title";
  paused = false;
  x = 0;
  y = 0;
  z = 0;
  vy = 0;
  heading = Math.PI;
  speed = 0;
  stage = 0;
  floor = 0;
  groundY = 0; // Hold camera elevation at takeoff until the next landing.
  checkpoint = 0;
  grace = 0;
  buffer = 0;
  time = 0;
  clock = 0;
  tutorial = true;
  keys = new Set<string>();
  stick = { x: 0, z: 0 };
  onChange = () => {};
  sound = (_event: "jump" | "land" | "save" | "letter" | "pop") => {};
  get active() {
    return (
      this.phase === "playing" ||
      this.phase === "envelopeReady" ||
      this.phase === "finished"
    );
  }
  get gift() {
    if (this.floor !== platforms.length - 1) return null;
    if (Math.hypot(this.x - 2, this.z - giftZ) < 1.3) return "letter";
    if (Math.hypot(this.x + 2, this.z - giftZ) < 1.3) return "ticket";
    return null;
  }
  clear() {
    this.keys.clear();
    this.stick = { x: 0, z: 0 };
    this.buffer = 0;
  }
  reset(index = this.checkpoint) {
    const p = platforms[index];
    this.x = p.x;
    this.z = p.z;
    this.floor = index;
    this.y = this.groundY = p.y;
    this.vy = this.speed = this.grace = 0;
    this.heading = Math.PI;
    this.clear();
  }
  enter(phase: Phase) {
    this.phase = phase;
    this.clear();
    this.time = 0;
    this.speed = 0;
    if (phase === "playing" || phase === "title") {
      this.tutorial = true;
      this.stage = this.checkpoint = 0;
      this.reset();
    }
    if (phase === "cinematic") {
      this.reset(platforms.length - 1);
      this.z = markerZ;
      this.checkpoint = this.floor;
    }
    if (phase === "envelopeReady") {
      this.heading = Math.PI / 4;
    }
    this.onChange();
  }
  open() {
    if (
      (this.phase === "envelopeReady" || this.phase === "finished") &&
      this.gift
    ) {
      this.sound("letter");
      this.enter(this.gift === "ticket" ? "ticketOpen" : "letterOpen");
    }
  }
  jump() {
    if (this.active) this.buffer = 0.12;
  }
  tick(dt = step) {
    this.clock += dt;
    this.time += dt;
    if (this.phase === "cinematic" && this.time >= 15) {
      this.enter("envelopeReady");
      return;
    }
    if (!this.active) return;
    const near = this.gift;
    const pressed = (a: string, b: string) =>
      Number(this.keys.has(a) || this.keys.has(b));
    const dx =
      this.stick.x +
      pressed("KeyD", "ArrowRight") -
      pressed("KeyA", "ArrowLeft");
    const dz =
      this.stick.z + pressed("KeyS", "ArrowDown") - pressed("KeyW", "ArrowUp");
    const len = Math.hypot(dx, dz);
    this.speed = Math.min(len, 1);
    if (len > 0.05) this.heading = Math.atan2(dx, dz);
    if (this.floor >= 0) this.grace = 0.1;
    if (this.buffer > 0 && this.grace > 0) {
      this.vy = 8;
      this.floor = -1;
      this.buffer = this.grace = 0;
      this.sound("jump");
    }
    this.buffer = Math.max(0, this.buffer - dt);
    this.grace = Math.max(0, this.grace - dt);
    const distance = (dt * 4.8) / Math.max(len, 1);
    this.x += dx * distance;
    this.z += dz * distance;
    const prevY = this.y,
      prevFloor = this.floor;
    this.vy -= 18 * dt;
    this.y += this.vy * dt;
    this.floor = -1;
    if (this.vy <= 0) {
      this.floor = platforms.findIndex(
        (p) => prevY >= p.y && this.y <= p.y && supports(p, this.x, this.z),
      );
      if (this.floor >= 0) {
        this.y = this.groundY = platforms[this.floor].y;
        this.vy = 0;
        if (prevFloor < 0) {
          this.sound("land");
        }
        if (this.floor > 0 && this.tutorial) {
          this.tutorial = false;
          this.onChange();
        }
        const stage = platforms[this.floor].checkpoint;
        if (stage !== undefined && stage > this.stage) {
          this.stage = stage;
          this.checkpoint = this.floor;
          this.sound("save");
          this.onChange();
        }
      }
    }
    const hitRail =
      this.y >= 0 &&
      hurdles.some(
        (h) =>
          Math.abs(this.z - h.z) < 0.36 &&
          Math.abs(this.x - h.x) < h.width / 2 + 0.2 &&
          this.y < h.height,
      );
    if (
      this.y < -8 ||
      hitRail ||
      (this.y <= lava.y && overLava(this.x, this.z))
    ) {
      this.reset();
      this.onChange();
    }
    if (
      this.phase === "playing" &&
      this.floor === platforms.length - 1 &&
      Math.hypot(this.x, this.z - markerZ) < 1.25
    )
      this.enter("cinematic");
    if (near !== this.gift) this.onChange();
  }
}
