import { useRef } from "react";
import { useFrame } from "@react-three/fiber";
import * as T from "three";
import { Cat } from "./Cat";
import { Level } from "./Level";
import { FallingGift, Fireworks } from "./Ending";
import { Game, step, hillZ } from "./physics";
export function Scene({ game: g, reduced }: { game: Game; reduced: boolean }) {
  const accumulator = useRef(0);
  const last = useRef("");
  const title = g.phase === "title" || g.phase === "intro";
  const movie = g.phase === "cinematic";
  useFrame(({ camera, size }, dt) => {
    if (document.hidden || g.paused) return;
    accumulator.current += Math.min(dt, 0.1);
    while (accumulator.current >= step) {
      g.tick();
      accumulator.current -= step;
    }
    const aspect = size.width / size.height;
    const mode = title ? "title" : movie ? "movie" : "play";
    const cam = camera as T.PerspectiveCamera;
    const fov = title
      ? 36
      : movie
        ? 46
        : Math.max(54, Math.min(76, 68 / aspect));
    const far = title || movie ? 48 : 32;
    if (cam.fov !== fov || cam.far !== far) {
      cam.far = far;
      cam.fov = fov;
      cam.updateProjectionMatrix();
    }
    if (title) {
      const dist = Math.max(9, 4.58 / aspect);
      cam.position.set(0, dist * 0.36, dist);
      cam.lookAt(0, dist * 0.16, 0);
    } else if (movie) {
      const pan = T.MathUtils.smoothstep(g.time, 11.25, 12.4);
      const x = 0;
      cam.position.set(x, 2.44 + pan, hillZ + 7);
      cam.lookAt(x, 2.84 - pan * 3, hillZ - 10);
    } else {
      const letter = g.phase === "envelopeReady";
      const follow =
        !reduced &&
        last.current === mode &&
        Math.abs(cam.position.z - g.z - 5) < 6 &&
        Math.abs(cam.position.x - g.x) < 6
          ? 1 - Math.exp(-dt * 14)
          : 1;
      const focus = g.z + (g.phase === "playing" ? 0 : 1.2);
      cam.position.x += ((letter ? g.x * 0.72 : g.x) - cam.position.x) * follow;
      cam.position.y += (6.35 + g.groundY - cam.position.y) * follow;
      cam.position.z += (focus + 5 - cam.position.z) * follow;
      cam.lookAt(cam.position.x, cam.position.y - 6.1, cam.position.z - 7.1);
    }
    last.current = mode;
  }, -1);
  return (
    <>
      <fog attach="fog" args={["#9980cf", title ? 11 : 13, title ? 42 : 38]} />
      <hemisphereLight args={["#fff4fb", "#c39cff", 1.28]} />
      <directionalLight
        position={[-3, 6, 4]}
        color="#ffdfab"
        intensity={1.73}
      />
      <directionalLight position={[2, 1, -4]} color="#ffbf85" intensity={4.4} />
      <Level game={g} title={title} reduced={reduced} />
      <Cat game={g} reduced={reduced} />
      {movie && <Fireworks game={g} reduced={reduced} />}
      {!title && g.phase !== "playing" && (
        <>
          <FallingGift game={g} reduced={reduced} />
          <FallingGift ticket game={g} reduced={reduced} />
        </>
      )}
    </>
  );
}
