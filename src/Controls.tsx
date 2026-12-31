import { ArrowBigUp } from "lucide-react";
import { useEffect, useRef, type PointerEvent } from "react";
import type { Game } from "./game/physics";
export function Controls({ game: g }: { game: Game }) {
  const stick = useRef<HTMLDivElement>(null!),
    pointer = useRef<number | null>(null);
  function release() {
    pointer.current = null;
    g.stick = { x: 0, z: 0 };
    if (stick.current) stick.current.style.transform = "";
  }
  useEffect(() => {
    window.addEventListener("blur", release);
    return () => {
      window.removeEventListener("blur", release);
      release();
    };
  }, [g]);
  function move(e: PointerEvent<HTMLDivElement>) {
    if (e.pointerId !== pointer.current) return;
    const r = e.currentTarget.getBoundingClientRect(),
      max = r.width * 0.32;
    const x = e.clientX - r.x - r.width / 2,
      z = e.clientY - r.y - r.height / 2;
    const scale = Math.max(max, Math.hypot(x, z));
    g.stick = { x: x / scale, z: z / scale };
    stick.current.style.transform =
      "translate(" + (x * max) / scale + "px," + (z * max) / scale + "px)";
  }
  return (
    <div className="touch">
      <div
        className="pad"
        aria-label="Movement joystick"
        onPointerDown={(e) => {
          if (pointer.current !== null) return;
          pointer.current = e.pointerId;
          e.currentTarget.setPointerCapture(e.pointerId);
          move(e);
        }}
        onPointerMove={move}
        onLostPointerCapture={(e) => {
          if (e.pointerId === pointer.current) release();
        }}
        onPointerCancel={release}
      >
        <div ref={stick} />
      </div>
      <button
        className="jump primary"
        aria-label="Jump"
        onPointerDown={(e) => {
          e.currentTarget.setPointerCapture(e.pointerId);
          g.jump();
        }}
        onClick={(e) => {
          if (!e.detail) g.jump();
        }}
      >
        <ArrowBigUp size={34} fill="currentColor" />
        Jump
      </button>
    </div>
  );
}
