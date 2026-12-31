import { useEffect, useMemo, useRef } from "react";
import { useFrame } from "@react-three/fiber";
import * as T from "three";
import { Lava } from "./Lava";
import { Ball, Glow, LightStar, random, starGeometry } from "./art";
import {
  Game,
  platforms,
  starRadius,
  markerZ,
  hurdles,
  hillZ,
} from "./physics";

const shape = new T.Shape();
shape.moveTo(-0.4, -0.5);
for (const [x, y] of [
  [0.4, -0.5],
  [0.5, -0.4],
  [0.5, 0.4],
  [0.4, 0.5],
  [-0.4, 0.5],
  [-0.5, 0.4],
  [-0.5, -0.4],
])
  shape.lineTo(x, y);
shape.closePath();
const block = new T.ExtrudeGeometry(shape, {
  depth: 0.25,
  bevelEnabled: true,
  bevelSegments: 2,
  bevelSize: 0.015,
  bevelThickness: 0.035,
});
block.rotateX(-Math.PI / 2);
block.translate(0, -0.285, 0);
const star = starGeometry(1.93, 1.14, 0.28, 0.12);
star.rotateX(-Math.PI / 2);
const disc = new T.CylinderGeometry(starRadius, starRadius, 0.04, 40);
const pebble = new T.SphereGeometry(1, 6, 4);
const cone = new T.ConeGeometry(1, 1, 8);
const stick = new T.CylinderGeometry(1, 1, 1, 8);
const rock = new T.DodecahedronGeometry();
type Vec = [number, number, number];
type Instance = [Vec, Vec, string, number?];
// Batch static props by geometry to keep the number of draw calls low on phones.
function Batch({
  geo,
  items,
  basic = false,
}: {
  geo: T.BufferGeometry;
  items: Instance[];
  basic?: boolean;
}) {
  const mesh = useMemo(() => {
    const mesh = new T.InstancedMesh(
      geo,
      basic
        ? new T.MeshBasicMaterial()
        : new T.MeshStandardMaterial({ roughness: 1, flatShading: true }),
      items.length,
    );
    const obj = new T.Object3D();
    items.forEach(([pos, scale, c, angle = 0], i) => {
      obj.position.set(...pos);
      obj.scale.set(...scale);
      obj.rotation.z = angle;
      obj.updateMatrix();
      mesh.setMatrixAt(i, obj.matrix);
      mesh.setColorAt(i, new T.Color(c));
    });
    return mesh;
  }, [geo, items, basic]);
  useEffect(
    () => () => {
      mesh.dispose();
      mesh.material.dispose();
    },
    [mesh],
  );
  return <primitive object={mesh} />;
}

function Garden({ title }: { title: boolean }) {
  const props = useMemo(() => {
    const rng = random(541),
      detail = random(528);
    const leaves: Instance[] = [],
      bulbs: Instance[] = [],
      trunks: Instance[] = [],
      stones: Instance[] = [],
      grass: Instance[] = [],
      lights: Instance[] = [],
      blocks: Instance[] = [];
    function tree(x: number, y: number, z: number, s: number) {
      trunks.push([
        [x, y + s * 0.3, z],
        [s * 0.068, s * 0.62, s * 0.068],
        "#64415c",
      ]);
      for (let i = 0; i < 3; i++) {
        const r = s * (0.32 - i * 0.061);
        leaves.push([
          [x, y + (0.47 + i * 0.181) * s, z],
          [r, 0.51 * s, r],
          ["#20335b", "#26446a", "#31577c"][i],
        ]);
      }
    }
    function flower(x: number, y: number, z: number, s: number) {
      const color = ["#ffb6ed", "#ffe478", "#fff4cf", "#b496ff", "#ff94bb"][
        Math.floor(rng() * 5)
      ];
      for (let j = 0; j < 5; j++) {
        const a = j * Math.PI * 0.4;
        bulbs.push([
          [
            x + 0.95 * s * Math.sin(a),
            y + s * (2.5 + Math.cos(a)),
            z + 0.52 * s * Math.cos(a),
          ],
          [s * 0.71, s * 0.95, s * 0.6],
          color,
          -a,
        ]);
      }
      lights.push([
        [x, y + 2.5 * s, z + s * 0.54],
        [0.66 * s, 0.66 * s, 0.5 * s],
        "#ffe076",
      ]);
      trunks.push([[x, y + s, z], [0.12 * s, s * 2, 0.12 * s], "#77a343"]);
    }
    function sprout(x: number, y: number, z: number, s: number) {
      for (let i = -1; i <= 1; i++) {
        grass.push([
          [x + i * s * 0.54, y + s * 0.54, z],
          [s * 0.27, s * (1.4 + rng()), s * 0.27],
          ["#8fbc60", "#b6cf62", "#519669", "#438374"][Math.floor(rng() * 4)],
          -i * 0.59,
        ]);
      }
    }
    function base(x: number, y: number, z: number, w: number, d: number) {
      blocks.push(
        [[x, y, z], [w, 0.96, d], "#5ca96e"],
        [[x, y - 0.23, z], [w * 0.97, 2.6, d * 0.97], "#825570"],
      );
      // Vines trail down the front lip, away from the walkable surface.
      for (let j = 0; j < 5; j++) {
        const xx = x + (detail() - 0.5) * w * 0.78;
        const length = 2 + detail() * 6;
        for (let k = 0; k < length; k++) {
          bulbs.push([
            [xx + Math.sin(k) * 0.072, y - 0.135 * k, z + d * 0.505],
            [0.098, 0.16, 0.075],
            k % 2 ? "#319576" : "#4d815f",
            Math.cos(k) * 0.55,
          ]);
        }
      }
      for (let j = 0; j < 9; j++) {
        const a = (j * Math.PI * 2) / 9;
        stones.push([
          [x + Math.sin(a) * w * 0.29, y - 1.35, z + Math.cos(a) * d * 0.29],
          [w * 0.24, 0.46 + rng() * 0.85, d * 0.23],
          j % 2 ? "#493b65" : "#68496b",
        ]);
      }
    }
    if (title) {
      // Rounded hill for the portrait.
      for (let j = 0; j < 650; j++) {
        const x = (rng() - 0.5) * 13,
          z = rng() * 5.7 - 2.7;
        const y = -0.045 * x * x - 0.049 * z * z;
        if (Math.abs(x) < 0.93 && z > -0.9) continue;
        sprout(x, y, z, 0.06 + rng() * 0.13);
        if (j % 3 === 0) flower(x, y + 0.012, z, 0.036 + rng() * 0.058);
      }
      for (const s of [-1, 1]) {
        for (let i = 0; i < 5; i++)
          tree(s * (5.1 + i * 0.77), -1.7, -2 - rng() * 2, 2.6 + rng() * 1.46);
      }
    } else {
      for (const { x, y, z, w, d, kind, checkpoint } of platforms) {
        if (kind === "star") continue;
        if (kind === "basalt") {
          blocks.push(
            [[x, y, z], [w, 1.15, d], "#544969"],
            [[x, y - 0.33, z], [w * 0.95, 6, d * 0.95], "#33263e"],
          );
          for (const side of [-1, 1]) {
            for (const edge of [-1, 1]) {
              const a = x + w * 0.4 * side,
                b = z + d * 0.4 * edge;
              stones.push([[a, y - 0.38, b], [0.23, 0.51, 0.23], "#44283f"]);
              lights.push([[a, y + 0.09, b], [0.064, 0.07, 0.064], "#ffbe54"]);
            }
          }
          continue;
        }
        base(x, y, z, w, d);
        for (let i = 0; i < w * d * 0.8; i++) {
          const a = detail() - 0.5,
            b = detail() - 0.5;
          bulbs.push([
            [x + a * w * 0.91, y + 0.003, z + b * d * 0.96],
            [0.043 + detail() * 0.087, 0.008, 0.047],
            i % 2 ? "#82bd6c" : "#49a774",
          ]);
        }
        for (const sign of [-1, 1]) {
          for (let j = 0; j < w * 4; j++) {
            const a = x + sign * (w / 2 - 0.1 - rng() * 0.39),
              b = z + (rng() - 0.5) * (d - 0.72);
            if (Math.abs(b - z) < 0.47) continue; // Leave the lateral arrows clear.
            sprout(a, y, b, 0.14);
            if (j % 2 === 0) flower(a, y + 0.03, b, 0.071);
          }
          if (checkpoint !== undefined || w >= 5)
            tree(x + sign * (w / 2 - 0.52), y, z - d / 2 + 0.58, 1.8 + rng());
        }
      }
    }
    for (let i = 0; i < (title ? 4 : Math.ceil(-hillZ / 4)); i++) {
      const s = i % 2 ? 1 : -1;
      const x =
          s * (title ? [6.1, 7.8, 13, 15][i] : (s > 0 ? 14 : 10) + rng() * 7),
        y = title ? [1, 1.55, 2.5, 0.3][i] : rng() * 6 - 2,
        z = title ? -10 - i * 2 : -i * 4 - 5;
      const w = title ? 3.55 : rng() * 3 + 2;
      base(x, y, z, w, w * 0.8);
      for (let j = 0; j < 18; j++) {
        const r = detail() * 0.27 + 0.09;
        bulbs.push([
          [
            x + (detail() - 0.5) * w * 0.83,
            y + r * 0.21,
            z + 0.66 * (detail() - 0.3),
          ],
          [r, r * 1.3, r],
          j % 2 ? "#328578" : "#576b8a",
        ]);
      }
      tree(x, y, z, w * 0.81);
      tree(x - 0.86, y, z + 0.3, w * 0.51);
      for (let j = 0; j < 6; j++)
        lights.push([
          [x + (rng() - 0.5) * w * 0.84, y + 0.16, z + w * 0.32],
          [0.065, 0.065, 0.065],
          "#ffe788",
        ]);
    }
    return { leaves, bulbs, trunks, stones, grass, lights, blocks };
  }, [title]);
  return (
    <>
      <Batch geo={block} items={props.blocks} />
      <Batch geo={cone} items={props.leaves} />
      <Batch geo={cone} items={props.grass} />
      <Batch geo={stick} items={props.trunks} />
      <Batch geo={rock} items={props.stones} />
      <Batch geo={pebble} items={props.bulbs} />
      <Batch geo={pebble} items={props.lights} basic />
    </>
  );
}
function Lantern({ position, scale = 1 }: { position: Vec; scale?: number }) {
  return (
    <group position={position} scale={scale}>
      <mesh position-y={0.47}>
        <cylinderGeometry args={[0.061, 0.092, 0.98, 8]} />
        <meshStandardMaterial color="#532f37" />
      </mesh>
      {[0.97, 1.51].map((y) => (
        <mesh key={y} position-y={y}>
          <cylinderGeometry args={[0.26, 0.23, 0.09, 6]} />
          <meshStandardMaterial color="#783c36" />
        </mesh>
      ))}
      <mesh position-y={1.63}>
        <coneGeometry args={[0.345, 0.23, 6]} />
        <meshStandardMaterial color="#814539" />
      </mesh>
      <Ball color="#ffae3b" position-y={1.76} scale={0.056} />
      <mesh position-y={1.24}>
        <cylinderGeometry args={[0.195, 0.195, 0.54, 6]} />
        <meshBasicMaterial color="#fff69d" />
      </mesh>
      {[-1, 1].map((s) => (
        <mesh key={s} position={[s * 0.158, 1.24, 0.114]}>
          <cylinderGeometry args={[0.025, 0.025, 0.53, 6]} />
          <meshStandardMaterial color="#693632" />
        </mesh>
      ))}
      <Glow size={2.45} position={[0, 1.25, 0.24]} opacity={0.95} />
    </group>
  );
}
function StarPlatform({ game, index }: { game: Game; index: number }) {
  const mat = useRef<T.MeshStandardMaterial>(null!);
  const { x, y, z } = platforms[index];
  useFrame(() => {
    mat.current.emissiveIntensity = game.floor === index ? 1.4 : 0.23;
  });
  return (
    <group position={[x, y, z]}>
      <mesh geometry={star} position-y={-0.29}>
        <meshStandardMaterial
          color="#ffc65a"
          emissive="#ff9228"
          emissiveIntensity={0.4}
        />
      </mesh>
      <mesh geometry={disc} position-y={-0.02}>
        <meshStandardMaterial ref={mat} color="#fff5be" emissive="#ffb636" />
      </mesh>
      <Glow size={5} position-y={-0.31} opacity={0.48} />
    </group>
  );
}
function Motes({
  title,
  game,
  reduced,
}: {
  title: boolean;
  game: Game;
  reduced: boolean;
}) {
  const group = useRef<T.Group>(null!);
  const dots = useMemo(() => {
    const rng = random(134);
    return Array.from(
      { length: 36 },
      () =>
        [
          (rng() - 0.5) * 14,
          rng() * 2.8 + 0.12,
          1 - rng() * 8,
          0.012 + rng() * 0.022,
        ] as const,
    );
  }, []);
  useFrame(() => {
    group.current.position.z = title ? 0 : game.z;
    if (!reduced)
      group.current.children.forEach((obj, i) => {
        obj.position.y = dots[i][1] + 0.16 * Math.sin(game.clock + i);
        obj.scale.setScalar(0.75 + 0.34 * Math.sin(game.clock * 1.8 + i));
      });
  });
  return (
    <group ref={group}>
      {dots.map(([x, y, z, r], i) => (
        <group key={i} position={[x, y, z]}>
          <Ball color="#fff185" lit={false} scale={r} />
          <Glow size={r * 12} />
        </group>
      ))}
    </group>
  );
}
export function Level({
  game: g,
  title,
  reduced,
}: {
  game: Game;
  title: boolean;
  reduced: boolean;
}) {
  const marker = useRef<T.Group>(null!);
  useFrame(({ size }) => {
    const t = reduced ? 0 : g.clock;
    const intro = g.phase === "intro";
    marker.current.visible = title || g.phase === "playing";
    marker.current.position.set(
      title ? -Math.min(1.32, (2.48 * size.width) / size.height) : 0,
      (intro ? 0.45 + Math.max(0, 1.8 - g.time) * 1.9 : title ? 1.45 : 1.45) +
        Math.sin(t * 2) * 0.066,
      title ? 0.16 : markerZ,
    );
    marker.current.rotation.z = 0.16 * Math.sin(t * 1.6);
  });
  return (
    <>
      <Garden title={title} />
      <Motes title={title} game={g} reduced={reduced} />
      <group ref={marker} scale={title ? 1 : 1.7}>
        <LightStar />
      </group>
      {title ? (
        <>
          <Ball color="#428562" scale={[11, 10, 10]} position-y={-10} />
          <Lantern position={[-2.49, -0.31, 0.07]} scale={1.21} />
          <Lantern position={[2.52, -0.29, -0.34]} scale={1.44} />
          <pointLight
            color="#ffa42b"
            position={[-1.42, 1.51, 0.53]}
            intensity={5}
            distance={4}
          />
          <pointLight
            color="#ffad38"
            position={[2.25, 1.4, 0.12]}
            intensity={8}
            distance={4}
          />
          {g.phase === "intro" && (
            <group position={[0.94, 0, -1.1]}>
              <mesh>
                <cylinderGeometry args={[0.24, 0.34, 6, 9]} />
                <meshStandardMaterial color="#53364b" />
              </mesh>
              <Ball color="#284766" position-y={3.97} scale={[2.85, 1.45, 2]} />
            </group>
          )}
        </>
      ) : (
        <>
          <Lava game={g} reduced={reduced} />
          <Trail />
          {hurdles.map((h) => (
            <group key={h.z} position={[h.x, 0, h.z]}>
              {[-1, 1].map((side) => (
                <group key={side} position-x={side * h.width * 0.48}>
                  <mesh position-y={h.height / 2}>
                    <cylinderGeometry args={[0.09, 0.12, h.height, 8]} />
                    <meshStandardMaterial color="#783451" />
                  </mesh>
                  <Ball
                    color="#ffdf68"
                    lit={false}
                    position-y={h.height + 0.05}
                    scale={0.115}
                  />
                  <Glow position-y={h.height + 0.05} color="#ff6467" size={1} />
                </group>
              ))}
              {Array.from({ length: 11 }, (_, i) => (
                <mesh
                  key={i}
                  position={[((i - 5) * h.width) / 11, h.height - 0.11, 0]}
                  rotation-z={Math.PI / 2}
                >
                  <cylinderGeometry
                    args={[0.115, 0.115, h.width / 11 + 0.002, 12]}
                  />
                  <meshStandardMaterial color={i % 2 ? "#fff6c2" : "#fa3046"} />
                </mesh>
              ))}
            </group>
          ))}
          {platforms.map((p, i) =>
            p.kind === "star" ? (
              <StarPlatform key={i} game={g} index={i} />
            ) : p.w >= 5 ? (
              <group key={i} position={[p.x, p.y, p.z]}>
                {[-1, 1].map((s) => (
                  <Lantern
                    key={s}
                    position={[s * (p.w / 2 - 0.48), 0, p.d / 2 - 0.62]}
                  />
                ))}
              </group>
            ) : null,
          )}
          {platforms.map((p, i) =>
            p.checkpoint ? (
              <mesh
                key={i}
                rotation-x={-Math.PI / 2}
                position={[p.x, p.y + 0.023, p.z]}
              >
                <ringGeometry args={[0.91, 1.02, 32]} />
                <meshBasicMaterial
                  color={p.checkpoint <= g.stage ? "#ffdd60" : "#fff3b1"}
                />
              </mesh>
            ) : null,
          )}
          {g.phase === "playing" && (
            <mesh rotation-x={-Math.PI / 2} position={[0, 0.02, markerZ]}>
              <ringGeometry args={[1.18, 1.25, 48]} />
              <meshBasicMaterial color="#ffed87" />
            </mesh>
          )}
        </>
      )}
    </>
  );
}

// Face the next landing, including the turns across the screen.
function Trail() {
  return (
    <>
      {platforms.slice(0, -1).map((p, i) => {
        const next = platforms[i + 1];
        const yaw = Math.atan2(p.x - next.x, p.z - next.z);
        const lateral = next.x !== p.x;
        const distance =
          p.kind === "star" ? 0.85 : (lateral ? p.w : p.d) * 0.5 - 0.43;
        return (
          <group key={i} position={[p.x, p.y + 0.04, p.z]} rotation-y={yaw}>
            <group position-z={-distance}>
              {[-1, 1].map((side) => (
                <mesh
                  key={side}
                  position-x={0.15 * side}
                  rotation-y={-0.67 * side}
                >
                  <boxGeometry args={[0.47, 0.022, 0.135]} />
                  <meshBasicMaterial
                    color={p.kind === "star" ? "#bb6048" : "#fff1a3"}
                  />
                </mesh>
              ))}
            </group>
          </group>
        );
      })}
    </>
  );
}
