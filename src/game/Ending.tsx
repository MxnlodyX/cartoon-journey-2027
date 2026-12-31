import { Sparkles } from "@react-three/drei/core/Sparkles.js";
import { useMemo, useRef } from "react";
import { useFrame } from "@react-three/fiber";
import * as T from "three";
import { Glow, shade, random, starGeometry } from "./art";
import type { Game } from "./physics";
const seal = starGeometry(0.1, 0.054, 0.012, 0.008);

export function Envelope({
  game: g,
  reduced,
}: {
  game: Game;
  reduced: boolean;
}) {
  const ref = useRef<T.Group>(null!);
  useFrame(() => {
    const fall = g.phase === "cinematic" ? Math.max(0, 15 - g.time) : 0;
    const obj = ref.current;
    obj.visible = fall <= 3;
    obj.position.set(
      2 + (reduced ? 0 : Math.sin(fall * 4) * 0.21),
      0.55 + fall * 1.42 + (reduced ? 0 : Math.sin(g.clock * 2) * 0.07),
      -64,
    );
    obj.rotation.z = reduced ? 0 : Math.sin(g.clock * 2) * 0.09;
  });
  return (
    <group ref={ref}>
      <Sparkles
        scale={[2, 2, 1]}
        count={24}
        size={6}
        color="#ffdf49"
        speed={reduced ? 0 : 1.3}
      />
      <Glow size={3} />
      <mesh>
        <boxGeometry args={[0.96, 0.65, 0.085]} />
        <meshStandardMaterial color="#ffedc2" />
      </mesh>
      <mesh
        position={[0, 0.17, 0.06]}
        scale={[0.55, 0.3, 1]}
        rotation-z={Math.PI}
      >
        <circleGeometry args={[1, 3, Math.PI / 2]} />
        <meshBasicMaterial color="#ffc682" />
      </mesh>
      <mesh position-z={0.09} geometry={seal}>
        <meshBasicMaterial color="#dd4d61" />
      </mesh>
      {Array.from({ length: 10 }, (_, i) => (
        <mesh
          key={i}
          position={[0.8 * Math.cos(2 * i), 0.74 * Math.sin(2 * i), 0.13]}
        >
          <octahedronGeometry args={[0.047]} />
          <meshBasicMaterial color="#fff290" />
        </mesh>
      ))}
    </group>
  );
}
const count = 60,
  slots = 5,
  trail = 7;
export function Fireworks({
  game: g,
  reduced,
}: {
  game: Game;
  reduced: boolean;
}) {
  const particles = useMemo(() => {
    const rng = random(25);
    return Array.from({ length: slots }, (_, i) => ({
      x: 0,
      y: 0,
      birth: -100,
      id: -1,
      colors: ["#ffb146", "#ff79ce", "#72efff", "#fff6a3", "#bf9bff"][i],
      positions: new T.BufferAttribute(new Float32Array(count * trail * 3), 3),
      vectors: Array.from({ length: count }, (_, j) => {
        const a = (Math.PI * 2 * j) / count,
          r = 1 + rng() * 2.1;
        return [Math.cos(a) * r, Math.sin(a) * r, rng() * 2];
      }),
    }));
  }, []);
  const root = useRef<T.Group>(null!);
  useFrame(({ size }) => {
    const t = g.time - 3;
    const interval = reduced ? 2 : 0.59;
    const id = Math.floor(t / interval);
    if (t >= 0 && t < 8.5) {
      const b = particles[id % slots];
      if (id !== b.id) {
        b.id = id;
        b.birth = t;
        b.x =
          Math.sin(id * 4.7 + 0.62) *
          Math.min(7, (size.width / size.height) * 5);
        b.y = 3.74 + Math.cos(id * 2.4) * 1.36;
        g.sound("pop");
      }
    }
    particles.forEach((b, i) => {
      const obj = root.current.children[i] as T.Points<
        T.BufferGeometry,
        T.PointsMaterial
      >;
      const age = t - b.birth;
      obj.visible = age >= 0 && age < 1.85;
      if (!obj.visible) return;

      obj.material.opacity = Math.min(1, (1.85 - age) * 0.92);
      for (let k = 0; k < trail; k++) {
        const a = Math.max(0, age - 0.021 * k);
        const r = reduced ? 0.54 : 1 - Math.exp(-a * 2.9);
        b.vectors.forEach(([x, y, z], j) =>
          b.positions.setXYZ(
            j * trail + k,
            b.x + r * x,
            b.y + r * y - (reduced ? 0 : a * a * 0.54),
            -79 + z,
          ),
        );
      }
      b.positions.needsUpdate = true;
    });
  });
  return (
    <group ref={root}>
      {particles.map((b) => (
        <points key={b.colors} frustumCulled={false}>
          <bufferGeometry>
            <primitive object={b.positions} attach="attributes-position" />
          </bufferGeometry>
          <pointsMaterial
            color={b.colors}
            size={0.38}
            map={shade}
            transparent
            blending={T.AdditiveBlending}
            depthWrite={false}
          />
        </points>
      ))}
    </group>
  );
}
