export type Platform = {
  x: number;
  z: number;
  w: number;
  d: number;
  star: boolean;
  checkpoint?: number;
};
function island(
  x: number,
  z: number,
  w: number,
  d = w,
  checkpoint?: number,
  star = false,
): Platform {
  return { x, z, w, d, checkpoint, star };
}
const star = (x: number, z: number) => island(x, z, 3.4, 3.4, undefined, true);
export const hillZ = -128;
export const markerZ = hillZ - 1;
export const giftZ = hillZ + 1;
export const platforms = [
  island(0, 0, 6, 6, 0),
  island(0, -5.5, 3),
  island(1.6, -9.5, 2.7),
  island(-0.8, -13.5, 2.6),
  island(-2, -18, 2.3),
  island(0.6, -22, 2.5),
  island(0, -27, 6, 5, 1),
  star(-1, -32),
  star(1.4, -36),
  star(2.7, -40),
  star(0.3, -44),
  star(-2.2, -48),
  star(-0.8, -52),
  star(1.5, -56),
  island(0, -61, 6, 5, 2),
  island(-1, -66, 1.65, 4),
  island(1, -70, 1.6, 3.4),
  island(1, -75, 3.8, 4.5),
  island(1, -79.5, 3.8, 4.5),
  island(1, -84, 3.8, 4.5),
  island(-1.3, -88, 2.1),
  island(-2, -92.5, 1.5, 3.4),
  island(0, -97, 6, 5, 3),
  star(1.5, -102),
  star(-1, -106),
  island(-1, -110.5, 2.7, 4.5),
  island(-1, -115, 2.7, 4.5),
  island(1.6, -119, 2),
  island(0.3, -123, 1.65, 2.2),
  island(0, hillZ, 10, 8),
];
// Rails span the joins of consecutive bridge sections.
export const hurdles = [
  { x: 1, z: -77.25, width: 3.8, height: 0.73 },
  { x: 1, z: -81.75, width: 3.8, height: 0.93 },
  { x: -1, z: -112.75, width: 2.7, height: 1.08 },
];
export const starRadius = 1.24;
export function supports(p: Platform, x: number, z: number) {
  const dx = Math.abs(x - p.x),
    dz = Math.abs(z - p.z);
  return p.star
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
    this.y = this.vy = this.speed = this.grace = 0;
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
    if (this.vy <= 0 && prevY >= 0 && this.y <= 0) {
      this.floor = platforms.findIndex((p) => supports(p, this.x, this.z));
      if (this.floor >= 0) {
        this.y = this.vy = 0;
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
    if (this.y < -8 || hitRail) {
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
