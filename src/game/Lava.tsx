import { useRef } from "react";
import { useFrame } from "@react-three/fiber";
import * as T from "three";
import { type Game, lava } from "./physics";
import { Glow } from "./art";

// Warped cells form floating crust with hot seams. Keep the surface flat so
// its visible edge and the collision plane always agree.
const fragmentShader = `
varying vec2 vUv;
uniform float time;
uniform vec2 span;
vec2 hash(vec2 p){
 return fract(sin(vec2(dot(p,vec2(127.1,311.7)),dot(p,vec2(269.5,183.3))))*43758.5453);
}
void main(){
 vec2 uv=vUv*span;
 vec2 p=uv*.96+vec2(.04*time,0.);
 p+=.13*sin(p.yx*3.+time*.55)+.05*sin(p.yx*7.-time*.32);
 vec2 cell=floor(p);
 float first=10.,second=10.;
 for(int x=-1;x<=1;x++)for(int y=-1;y<=1;y++){
  vec2 offset=vec2(float(x),float(y));
  vec2 center=.5+.39*sin(hash(cell+offset)*6.283+time*.36);
  float dist=length(offset+center-fract(p));
  second=min(second,max(first,dist));
  first=min(first,dist);
 }
 float seam=second-first;
 float heat=.5+.25*sin(uv.x*1.4+time)+.25*cos(uv.y*2.6+uv.x-time*.67);
 vec3 crust=mix(vec3(.31,.045,.125),vec3(.9,.13,.08),heat);
 vec3 fire=mix(vec3(1.,.225,.045),vec3(1.,.58,.085),heat);
 vec3 color=mix(fire,crust,smoothstep(.06,.44,seam));
 color+=vec3(.17,.41,.25)*(1.-smoothstep(.0,.075,seam));
 gl_FragColor=vec4(color,1.);
}`;
export function Lava({ game, reduced }: { game: Game; reduced: boolean }) {
  const mat = useRef<T.ShaderMaterial>(null!);
  const embers = useRef<T.Group>(null!);
  useFrame(() => {
    const t = reduced ? 0 : game.clock;
    mat.current.uniforms.time.value = t;
    embers.current.children.forEach((obj, i) => {
      const rise = (t * 0.44 + i * 0.618) % 1;
      obj.position.y = rise * 1.4;
      obj.scale.setScalar(0.025 + 0.044 * Math.sin(rise * Math.PI));
    });
  });
  return (
    <group position={[lava.x, lava.y, lava.z]}>
      <mesh rotation-x={-Math.PI / 2}>
        <planeGeometry args={[lava.w, lava.d]} />
        <shaderMaterial
          ref={mat}
          uniforms={{
            time: { value: 0 },
            span: { value: new T.Vector2(lava.w, lava.d) },
          }}
          vertexShader={`varying vec2 vUv; void main(){vUv=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`}
          fragmentShader={fragmentShader}
        />
      </mesh>
      <mesh position-y={-0.38}>
        <boxGeometry args={[lava.w, 0.72, lava.d]} />
        <meshStandardMaterial color="#6a293b" />
      </mesh>
      <mesh position-y={-0.075}>
        <boxGeometry args={[lava.w + 0.02, 0.1, lava.d + 0.02]} />
        <meshBasicMaterial color="#ff8824" />
      </mesh>
      <group ref={embers}>
        {Array.from({ length: 42 }, (_, i) => (
          <mesh
            key={i}
            position={[
              (((i * 0.754) % 1) - 0.5) * lava.w,
              0,
              (((i * 0.393) % 1) - 0.5) * lava.d,
            ]}
          >
            <octahedronGeometry />
            <meshBasicMaterial color="#ffdf77" />
          </mesh>
        ))}
      </group>
      {[-6, 0, 6].map((x) => (
        <Glow
          key={x}
          size={9}
          position={[x, 0.12, 0]}
          color="#ff481b"
          opacity={0.46}
        />
      ))}
    </group>
  );
}
