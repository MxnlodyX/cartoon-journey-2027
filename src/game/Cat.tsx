import { useRef } from "react";
import * as T from "three";
import { useFrame } from "@react-three/fiber";
import { Ball, shade } from "./art";
import { type Game, platforms, supports } from "./physics";
const fur = "#211c33",
  cream = "#ffda91";
const tail = new T.TubeGeometry(
  new T.CatmullRomCurve3([
    new T.Vector3(0.12, 0.35, -0.25),
    new T.Vector3(0.69, 0.22, -0.45),
    new T.Vector3(0.94, 0.44, -0.43),
    new T.Vector3(1.03, 0.79, -0.42),
  ]),
  20,
  0.115,
  12,
);
function Ear({ side: s }: { side: number }) {
  return (
    <group position={[s * 0.46, 0.39, 0]} rotation-z={-s * 0.37}>
      <Ball color={fur} scale={[0.222, 0.396, 0.154]} />
      <Ball
        color="#df8083"
        position={[0, 0.054, 0.06]}
        scale={[0.137, 0.265, 0.102]}
      />
    </group>
  );
}
function Eye({ side: s }: { side: number }) {
  return (
    <group position={[s * 0.29, -0.036, 0.503]} rotation-y={s * 0.38}>
      <Ball color="#0c0817" scale={[0.187, 0.212, 0.088]} />
      <Ball
        color="#ffb638"
        lit={false}
        scale={[0.163, 0.18, 0.081]}
        position-z={0.021}
      />
      <Ball
        color="#ffdf69"
        lit={false}
        scale={[0.129, 0.12, 0.064]}
        position={[0, -0.049, 0.051]}
      />
      <Ball
        color="#120d20"
        lit={false}
        position={[-0.008, 0.038, 0.072]}
        scale={[0.125, 0.145, 0.072]}
      />
      <Ball
        color="#fff9de"
        lit={false}
        position={[-0.048, 0.099, 0.133]}
        scale={0.039}
      />
      <Ball
        color="#fff5b8"
        lit={false}
        position={[0.056, 0.038, 0.142]}
        scale={0.016}
      />
    </group>
  );
}
export function Cat({ game: g, reduced }: { game: Game; reduced: boolean }) {
  const root = useRef<T.Group>(null!),
    body = useRef<T.Group>(null!),
    head = useRef<T.Group>(null!),
    eyes = useRef<T.Group>(null!),
    arms = useRef<T.Group>(null!),
    feet = useRef<T.Group>(null!),
    curl = useRef<T.Group>(null!),
    shadow = useRef<T.Mesh>(null!);
  useFrame((_, dt) => {
    const t = g.clock,
      m = reduced ? 0 : 1,
      walk = Math.sin(t * 15) * g.speed,
      air = g.floor < 0;
    const pose = g.phase === "title" || g.phase === "intro";
    const sleep = g.phase === "intro" && g.time < 1.8;
    const turn = pose ? -0.22 : g.heading;
    const r = root.current;
    r.rotation.y +=
      (pose || reduced ? 1 : 1 - Math.exp(-dt * 19)) *
      Math.atan2(Math.sin(turn - r.rotation.y), Math.cos(turn - r.rotation.y));
    r.position.set(g.x, g.y, g.z);
    r.scale.setScalar(pose ? 1 : 0.61);
    const below = air
      ? platforms.find((p) => p.y <= g.y && supports(p, g.x, g.z))
      : platforms[g.floor];
    shadow.current.visible = !!below;
    if (below) shadow.current.position.y = (below.y + 0.019 - g.y) / r.scale.y;
    body.current.position.y =
      m * (Math.sin(t * 2.4) * 0.013 + Math.abs(walk) * 0.052) +
      (sleep ? -0.2 : 0);
    body.current.scale.y = sleep ? 0.8 : 1;
    head.current.rotation.set(
      sleep ? 0.18 : pose ? -0.085 : air ? -0.2 : 0,
      pose ? -0.06 : 0,
      pose ? 0.11 + Math.sin(t * 1.7) * m * 0.03 : walk * 0.046 * m,
    );
    eyes.current.visible = !sleep && (reduced || t % 4.5 <= 4.36);
    curl.current.rotation.x = m * Math.sin(t * 3) * 0.27;
    arms.current.children.forEach((arm, i) => {
      const side = i === 0 ? -1 : 1;
      arm.rotation.z =
        side *
        (air ? 1.42 : sleep ? 0.85 : 0.36 + 0.08 * m * Math.sin(t * 2.4));
      arm.rotation.x = sleep ? -0.8 : air ? -0.55 : -0.26 + side * walk * 0.88;
    });
    feet.current.children.forEach((foot, i) => {
      const stride = (i === 0 ? 1 : -1) * walk;
      foot.position.y = 0.18 + (air ? 0.06 : Math.max(stride, 0) * 0.14);
      foot.rotation.x = air ? -0.7 : stride * 0.6;
    });
  });
  return (
    <group ref={root}>
      <mesh ref={shadow} rotation-x={-Math.PI / 2}>
        <planeGeometry args={[1.77, 1.14]} />
        <meshBasicMaterial
          map={shade}
          color="#140d30"
          transparent
          depthWrite={false}
          opacity={0.94}
        />
      </mesh>
      <group ref={feet}>
        {[-1, 1].map((i) => (
          <Ball
            key={i}
            color={fur}
            position={[i * 0.202, 0.18, 0.018]}
            scale={[0.168, 0.218, 0.207]}
          />
        ))}
      </group>
      <group ref={body}>
        <group ref={arms}>
          {[-1, 1].map((side) => (
            <group key={side} position={[side * 0.345, 0.752, 0.102]}>
              <Ball
                color={fur}
                position-y={-0.155}
                scale={[0.124, 0.235, 0.138]}
              />
              <Ball
                color="#30273f"
                position={[0, -0.33, 0.042]}
                scale={[0.146, 0.153, 0.158]}
              />
              <Ball
                color="#ee9398"
                position={[0, -0.463, 0.067]}
                scale={[0.067, 0.022, 0.056]}
              />
            </group>
          ))}
        </group>
        <group ref={curl}>
          <mesh geometry={tail}>
            <meshStandardMaterial color={fur} />
          </mesh>
          <Ball color={fur} position={[1.03, 0.79, -0.42]} scale={0.115} />
        </group>
        <Ball color={fur} position-y={0.548} scale={[0.43, 0.51, 0.408]} />
        <group position-y={0.889} rotation-z={-0.09}>
          <Ball
            color="#e8a85d"
            scale={[0.515, 0.158, 0.493]}
            position-y={-0.048}
          />
          <Ball color={cream} scale={[0.535, 0.16, 0.5]} position-y={0.03} />
          <group
            position={[0.255, -0.216, 0.433]}
            rotation-z={0.28}
            rotation-y={0.55}
          >
            <Ball color={cream} scale={[0.125, 0.29, 0.063]} />
            {[-2, -1, 0, 1, 2].map((i) => (
              <Ball
                key={i}
                color={cream}
                position={[0.044 * i, -0.245 + i * i * 0.012, 0]}
                scale={[0.016, 0.09, 0.021]}
              />
            ))}
          </group>
        </group>
        <group ref={head} position-y={1.404}>
          <Ear side={-1} />
          <Ear side={1} />
          <Ball color={fur} scale={[0.747, 0.627, 0.59]} />
          <group ref={eyes}>
            <Eye side={-1} />
            <Eye side={1} />
          </group>
          {[-1, 1].map((i) => (
            <Ball
              key={i}
              color="#090616"
              scale={[0.136, 0.017, 0.036]}
              position={[i * 0.29, -0.042, 0.546]}
              rotation-y={i * 0.37}
            />
          ))}
          <Ball
            color="#ff929c"
            position={[0, -0.122, 0.583]}
            scale={[0.054, 0.033, 0.029]}
          />
          {[-1, 1].map((i) => (
            <group key={i}>
              <Ball
                color="#ba6a82"
                position={[0.46 * i, -0.204, 0.422]}
                rotation-y={i * 0.58}
                scale={[0.085, 0.025, 0.014]}
              />
              {[0, 1].map((j) => (
                <Ball
                  key={j}
                  color="#b198ad"
                  scale={[0.177, 0.006, 0.006]}
                  position={[0.682 * i, -0.157 - j * 0.081, 0.329]}
                  rotation-z={i * (0.085 - j * 0.29)}
                />
              ))}
            </group>
          ))}
        </group>
      </group>
    </group>
  );
}
