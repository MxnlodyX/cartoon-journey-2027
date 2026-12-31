import * as T from "three";
import type { ThreeElements } from "@react-three/fiber";

export function random(seed: number) {
  return () => {
    seed = (Math.imul(1664525, seed) + 1013904223) >>> 0;
    return seed / 4294967296;
  };
}
export function softTexture(power: number) {
  const c = document.createElement("canvas");
  c.width = c.height = 128;
  const ctx = c.getContext("2d")!;
  const grad = ctx.createRadialGradient(64, 64, 0, 64, 64, 64);
  for (let i = 0; i <= 20; i++)
    grad.addColorStop(
      i / 20,
      "rgba(255,255,255," + Math.pow(1 - i / 20, power) + ")",
    );
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 128, 128);
  return new T.CanvasTexture(c);
}
export const glow = softTexture(2.6);
export const shade = softTexture(0.85);
export function Glow({
  size,
  color = "#ffb42e",
  opacity = 0.7,
  ...props
}: ThreeElements["sprite"] & {
  size: number;
  color?: string;
  opacity?: number;
}) {
  return (
    <sprite scale={[size, size, 1]} {...props}>
      <spriteMaterial
        map={glow}
        color={color}
        blending={T.AdditiveBlending}
        depthWrite={false}
        transparent
        opacity={opacity}
      />
    </sprite>
  );
}
// Keep the dark silhouette readable against both night sky and grass.
const velvet = new T.MeshStandardMaterial({ color: "#1c192e", roughness: 0.9 });
velvet.onBeforeCompile = (shader) => {
  shader.fragmentShader = shader.fragmentShader.replace(
    "#include <opaque_fragment>",
    `
 float edge = pow(1.0-max(dot(normal,normalize(vViewPosition)),0.0),3.2);
 outgoingLight += edge*mix(vec3(.04,.015,.08),vec3(.65,.29,.102),smoothstep(-.36,.85,normal.y));
 #include <opaque_fragment>
 `,
  );
};
const ball = new T.SphereGeometry(1, 28, 20);
export function Ball({
  color,
  lit = true,
  ...props
}: ThreeElements["mesh"] & { color: string; lit?: boolean }) {
  return (
    <mesh geometry={ball} {...props}>
      {color === "#211c33" ? (
        <primitive object={velvet} attach="material" />
      ) : lit ? (
        <meshStandardMaterial color={color} roughness={0.82} />
      ) : (
        <meshBasicMaterial color={color} />
      )}
    </mesh>
  );
}
export function starGeometry(
  outer: number,
  inner: number,
  depth: number,
  bevel: number,
) {
  const s = new T.Shape();
  for (let i = 0; i < 10; i++) {
    const t = (i * Math.PI) / 5,
      r = i % 2 ? inner : outer;
    s[i ? "lineTo" : "moveTo"](Math.sin(t) * r, Math.cos(t) * r);
  }
  s.closePath();
  const geo = new T.ExtrudeGeometry(s, {
    depth,
    bevelSize: bevel,
    bevelThickness: bevel,
    bevelSegments: 3,
  });
  geo.translate(0, 0, -depth / 2);
  return geo;
}
const star = starGeometry(0.28, 0.151, 0.06, 0.036);
export function LightStar() {
  return (
    <group>
      <mesh geometry={star}>
        <meshStandardMaterial
          color="#ffda59"
          emissive="#ffad26"
          emissiveIntensity={1.3}
        />
      </mesh>
      <Glow size={2.1} />
      <Glow size={0.84} position-z={0.11} color="#ffffae" />
    </group>
  );
}
