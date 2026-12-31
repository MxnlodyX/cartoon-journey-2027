import { Sparkles } from "@react-three/drei/core/Sparkles.js";
import { useMemo, useRef } from "react";
import { useFrame } from "@react-three/fiber";
import * as T from "three";
import { Glow, Ball, random, starGeometry } from "./art";
import { type Game, giftZ, hillZ } from "./physics";
const seal = starGeometry(0.1, 0.054, 0.012, 0.008);

export function FallingGift({
  game: g,
  ticket = false,
  reduced,
}: {
  game: Game;
  ticket?: boolean;
  reduced: boolean;
}) {
  const ref = useRef<T.Group>(null!);
  useFrame(() => {
    const fall = g.phase === "cinematic" ? Math.max(0, 15 - g.time) : 0;
    const obj = ref.current;
    obj.visible = fall <= (ticket ? 2.55 : 3);
    obj.position.set(
      (ticket ? -2 : 2) + (reduced ? 0 : Math.sin(fall * 4) * 0.21),
      0.55 +
        fall * (ticket ? 1.72 : 1.42) +
        (reduced ? 0 : Math.sin(g.clock * 2) * 0.07),
      giftZ,
    );
    obj.rotation.x = -0.38;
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
      <Glow size={3} color={ticket ? "#ff6ab3" : "#ffc344"} />
      {ticket ? (
        <group>
          <mesh>
            <boxGeometry args={[1.22, 0.69, 0.09]} />
            <meshBasicMaterial color="#f25793" />
          </mesh>
          <mesh position-z={0.05}>
            <boxGeometry args={[1.14, 0.6, 0.012]} />
            <meshBasicMaterial color="#ffd4e7" />
          </mesh>
          <Ball
            lit={false}
            color="#583250"
            scale={[0.175, 0.145, 0.05]}
            position={[-0.12, -0.065, 0.065]}
          />
          {[-1, 0, 1].map((i) => (
            <Ball
              key={i}
              lit={false}
              color="#583250"
              scale={[0.057, 0.073, 0.03]}
              position={[-0.12 + i * 0.142, 0.16 - 0.05 * i * i, 0.064]}
            />
          ))}
          {[-2, -1, 0, 1, 2].map((i) => (
            <mesh key={i} position={[0.33, i * 0.132, 0.073]}>
              <boxGeometry args={[0.024, 0.084, 0.01]} />
              <meshBasicMaterial color="#f25793" />
            </mesh>
          ))}
          <mesh geometry={seal} position={[0.452, 0, 0.08]} scale={0.8}>
            <meshBasicMaterial color="#ec4174" />
          </mesh>
        </group>
      ) : (
        <>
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
        </>
      )}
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
// Each vertex holds a launch vector and a sample time along its spark's tail.
// Motion, gravity, twinkle and fading run on the GPU, without reallocating buffers.
const trails = 13,
  rays = 144;
const colors = [
  ["#ff963f", "#fff29c"],
  ["#ff499d", "#ffccc0"],
  ["#45dcff", "#d5fff2"],
  ["#e096ff", "#ffcbff"],
  ["#ff5665", "#ffe494"],
  ["#ffbc48", "#fffadb"],
];
function burst(kind: number) {
  const randomFloat = random(50 + kind);
  const vectors = [],
    history = [],
    tint = [];
  const palette = colors[kind].map((c) => new T.Color(c));
  for (let j = 0; j < rays; j++) {
    const a = j * 2.399963,
      ring = j % 3,
      seed = randomFloat();
    const radius =
      kind === 2 ? (ring === 0 ? 0.64 : 1) : 0.3 + 0.73 * Math.sqrt(seed);
    let x = Math.cos(a) * radius,
      y = Math.sin(a) * radius;
    if (kind === 1) {
      x = Math.sin(a) ** 3;
      y =
        (13 * Math.cos(a) -
          5 * Math.cos(2 * a) -
          2 * Math.cos(3 * a) -
          Math.cos(4 * a)) /
        16;
    }
    if (kind === 3) {
      const vertex = (i: number) =>
        [Math.sin((i * Math.PI) / 5), Math.cos((i * Math.PI) / 5)].map(
          (n) => n * (i % 2 ? 0.48 : 1),
        );
      const t = (j / rays) * 10,
        i = Math.floor(t),
        start = vertex(i),
        end = vertex(i + 1);
      x = T.MathUtils.lerp(start[0], end[0], t - i);
      y = T.MathUtils.lerp(start[1], end[1], t - i);
    }
    const c = palette[ring === 0 ? 1 : 0];
    for (let k = 0; k < trails; k++) {
      vectors.push(x, y, seed);
      history.push(k / (trails - 1), j);
      tint.push(c.r, c.g, c.b);
    }
  }
  const geo = new T.BufferGeometry();
  geo.setAttribute("position", new T.Float32BufferAttribute(vectors, 3));
  geo.setAttribute("sampleInfo", new T.Float32BufferAttribute(history, 2));
  geo.setAttribute("tint", new T.Float32BufferAttribute(tint, 3));
  return geo;
}
const vertexShader = `
attribute vec2 sampleInfo;
attribute vec3 tint;
uniform float age, pixels, still, radius;
varying vec3 hue;
varying float power;
void main(){
 float tail=sampleInfo.x;
 float t=max(0.,age-.245*tail);
 float seed=position.z;
 vec3 p=vec3(position.xy*radius*(1.-exp(-2.6*t)),seed*1.25);
 p.y-=.69*t*t;
 float spark=.78+.22*sin(t*19.+seed*66.);
 float bright=(1.-smoothstep(1.0+seed*.5,2.45,t))*spark;
 if (still>0.){
   p.xy=position.xy*radius*.84;
   bright=smoothstep(0.,.5,t)*(1.-smoothstep(1.,2.4,t));
 }
 hue=mix(tint,vec3(1.,.63,.2),tail*.6);
 power=bright*pow(1.-tail,2.);
 if(age<0.){
   p=vec3(0.,(age-.12*tail)*14.,0.);
   hue=vec3(1.,.64,.12);
   power=1.-tail;
 }
 if((age<0. && sampleInfo.y>0.)|| (still>0. && tail>0.) || power<.005){
   gl_Position=vec4(2.,2.,2.,1.);gl_PointSize=1.;return;
 }
 gl_Position=projectionMatrix*modelViewMatrix*vec4(p,1.);
 gl_PointSize=max(2.,pixels*(.021+.009*seed)*(1.-.66*tail));
}`;
const fragmentShader = `
varying vec3 hue;
varying float power;
void main(){
 float r=2.*length(gl_PointCoord-.5);
 float core=1.-smoothstep(.05,.36,r);
 float glow=pow(max(0.,1.-r),2.);
 gl_FragColor=vec4(hue*.85+vec3(.65*core),power*min(1.,.7*glow+core));
}`;

export function Fireworks({
  game: g,
  reduced,
}: {
  game: Game;
  reduced: boolean;
}) {
  const slots = useMemo(
    () =>
      colors.map((_, i) => ({
        geometry: burst(i),
        uniforms: {
          age: { value: 0 },
          pixels: { value: 0 },
          radius: { value: 5 },
          still: { value: 0 },
        },
        last: -1,
      })),
    [],
  );
  const root = useRef<T.Group>(null!);
  useFrame(({ size, gl }) => {
    const t = g.time - 3;
    const spacing = reduced ? 2 : 0.62;
    slots.forEach((slot, i) => {
      const obj = root.current.children[i] as T.Points<
        T.BufferGeometry,
        T.ShaderMaterial
      >;
      const uniforms = obj.material.uniforms;
      const id =
        i +
        slots.length *
          Math.floor(((t + (reduced ? 0 : 0.48)) / spacing - i) / slots.length);
      const age = t - id * spacing;
      obj.visible = id >= 0 && id * spacing < 8.25 && age < 2.6;
      if (!obj.visible) return;
      if (age >= 0 && id !== slot.last) {
        g.sound("pop");
        slot.last = id;
      }
      const spread = Math.min(11, (5.25 * size.width) / size.height);
      const side = [-0.91, 0.91, -0.34, 0.52, -0.73, 0.14][i];
      obj.position.set(
        side * spread * (id >= 6 ? -1 : 1),
        3.8 + Math.sin(id * 2.5) * 1.1,
        hillZ - 14,
      );
      uniforms.age.value = age;
      uniforms.radius.value = (id > 10 ? 6.4 : 5.05) + 0.42 * Math.cos(id);
      uniforms.pixels.value = size.height * gl.getPixelRatio();
      uniforms.still.value = Number(reduced);
    });
  });
  return (
    <group ref={root}>
      {slots.map(({ geometry, uniforms }, i) => (
        <points key={i} geometry={geometry} frustumCulled={false}>
          <shaderMaterial
            uniforms={uniforms}
            vertexShader={vertexShader}
            fragmentShader={fragmentShader}
            transparent
            blending={T.AdditiveBlending}
            depthWrite={false}
          />
        </points>
      ))}
    </group>
  );
}
