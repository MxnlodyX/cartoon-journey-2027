import { useEffect, useRef } from "react";
import { random } from "./game/art";

export function Sky() {
  const ref = useRef<HTMLCanvasElement>(null!);
  useEffect(() => {
    function draw() {
      const c = ref.current,
        rng = random(4531);
      const dpr = Math.min(window.devicePixelRatio, 1.5);
      const w = (c.width = innerWidth * dpr),
        h = (c.height = innerHeight * dpr),
        u = Math.min(w, h);
      const ctx = c.getContext("2d")!;
      const gradient = ctx.createLinearGradient(0, 0, 0, h);
      [
        "#0e1037",
        "#232265",
        "#514198",
        "#aa71b3",
        "#ffa584",
        "#6949a2",
      ].forEach((color, i) => gradient.addColorStop(i / 5, color));
      ctx.fillStyle = gradient;
      ctx.fillRect(0, 0, w, h);
      function haze(x: number, y: number, r: number, color: string) {
        const grad = ctx.createRadialGradient(x, y, 0, x, y, r);
        grad.addColorStop(0, color);
        grad.addColorStop(1, "transparent");
        ctx.fillStyle = grad;
        ctx.fillRect(x - r, y - r, 2 * r, 2 * r);
      }
      for (let i = 0; i < 65; i++)
        haze(rng() * w, rng() * h * 0.65, u * 0.21, "#ae8aff13");
      function dot(x: number, y: number, r: number, color: string) {
        ctx.beginPath();
        ctx.arc(x, y, r, 0, Math.PI * 2);
        ctx.fillStyle = color;
        ctx.fill();
      }
      for (let i = 0; i < (w * h) / 1340; i++) {
        const x = rng() * w,
          y = rng() * h * 0.77,
          s = rng() ** 4 * u * 0.0024 + 0.45;
        ctx.globalAlpha = 0.24 + rng() * 0.76;
        dot(x, y, s, "#fffbe5");
        if (s > 0.0018 * u) {
          haze(x, y, s * 5, "#ffd58499");
          if (rng() > 0.58) {
            ctx.fillStyle = "#ffeda2";
            ctx.beginPath();
            for (let j = 0; j < 8; j++) {
              const a = (j * Math.PI) / 4,
                r = j % 2 ? s * 0.72 : s * 3.4;
              ctx.lineTo(x + Math.sin(a) * r * 0.74, y + Math.cos(a) * r);
            }
            ctx.closePath();
            ctx.fill();
          }
        }
      }
      ctx.globalAlpha = 1;
      for (const [x, y] of [
        [0.15, 0.19],
        [0.73, 0.36],
        [0.08, 0.41],
        [0.87, 0.1],
      ]) {
        const a = x * w,
          b = y * h;
        const streak = ctx.createLinearGradient(
          a,
          b,
          a + 0.146 * u,
          b - 0.072 * u,
        );
        streak.addColorStop(0, "#fff4c6");
        streak.addColorStop(1, "#ffd2ee00");
        ctx.fillStyle = streak;
        ctx.beginPath();
        ctx.moveTo(a, b);
        ctx.lineTo(a + 0.146 * u, b - 0.072 * u);
        ctx.lineTo(a, b + u * 0.0025);
        ctx.fill();
        haze(a, b, u * 0.017, "#fffbc6");
        dot(a, b, u * 0.002, "#fffbe9");
      }
      const mx = w * (w < h ? 0.89 : 0.768),
        my = h * (w < h ? 0.32 : 0.195),
        r = u * 0.055;
      haze(mx, my, r * 3.4, "#ffcd7866");
      ctx.save();
      ctx.translate(mx, my);
      ctx.rotate(0.57);
      ctx.beginPath();
      ctx.arc(0, 0, r, -0.34, Math.PI + 0.34);
      ctx.arc(0, -0.667 * r, r, Math.PI - 0.34, 0.34, true);
      ctx.fillStyle = "#fff4b5";
      ctx.shadowBlur = r * 0.44;
      ctx.shadowColor = "#ffbe56";
      ctx.fill();
      ctx.restore();
      // Layers of overlapping cloud banks, lit from below.
      for (let layer = 0; layer < 4; layer++) {
        for (let x = -0.08 * w; x < w * 1.14;) {
          const rad = (0.05 + rng() * 0.11) * u;
          const y =
            (0.685 +
              layer * 0.078 -
              0.16 * Math.pow(Math.abs(x / w - 0.5) * 2, 2) +
              rng() * 0.055) *
            h;
          const g = ctx.createLinearGradient(0, y - rad, 0, y + rad * 0.73);
          g.addColorStop(
            0,
            ["#cc95ce", "#b587cc", "#8566b4", "#5a5098"][layer],
          );
          g.addColorStop(
            0.12,
            ["#b584ca", "#a372bf", "#785ba7", "#50448a"][layer],
          );
          g.addColorStop(
            1,
            ["#9566b7", "#7752a8", "#54448e", "#30296a"][layer],
          );
          ctx.fillStyle = g;
          ctx.beginPath();
          ctx.arc(x, y, rad, 0, Math.PI * 2);
          ctx.fill();
          ctx.fillRect(x - rad, y, rad * 2, h);
          x += rad * (0.47 + rng() * 0.72);
        }
      }
    }
    draw();
    window.addEventListener("resize", draw);
    return () => window.removeEventListener("resize", draw);
  }, []);
  return <canvas className="sky" ref={ref} />;
}
