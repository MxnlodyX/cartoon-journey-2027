import { useEffect, useRef, useState } from "react";
import { Download, Sparkles, X } from "lucide-react";
import { copy } from "./content";
import kitten from "./cafe-kitten.svg";

const { redeem, ...text } = copy.ticket;
// Draw directly at export resolution so screenshots and downloads share a layout.
async function drawTicket(canvas: HTMLCanvasElement) {
  const cat = new Image();
  cat.src = kitten;
  await Promise.all([
    cat.decode(),
    document.fonts.load("700 60px Fredoka"),
    document.fonts.load('500 40px "Noto Sans Thai"', text.offer),
  ]);
  const ctx = canvas.getContext("2d")!;
  ctx.setTransform(2, 0, 0, 2, 0, 0);
  const box = (
    x: number,
    y: number,
    w: number,
    h: number,
    r: number,
    color: string,
  ) => {
    ctx.beginPath();
    ctx.roundRect(x, y, w, h, r);
    ctx.fillStyle = color;
    ctx.fill();
  };
  const label = (
    s: string,
    x: number,
    y: number,
    font: string,
    color: string,
    maxWidth = 465,
  ) => {
    ctx.fillStyle = color;
    ctx.font = font;
    ctx.textAlign = "center";
    ctx.fillText(s, x, y, maxWidth);
  };
  const red = "#df112b";
  const cream = "#fffaf0";
  const ink = "#202b4a";
  box(0, 0, 940, 380, 32, red);
  box(10, 10, 920, 360, 24, cream);
  ctx.save();
  ctx.beginPath();
  ctx.roundRect(10, 10, 920, 360, 24);
  ctx.clip();
  // Overlapping stripes form the gingham behind the character.
  for (let i = 0; i < 380; i += 48) {
    if (i < 324) box(i, 0, 24, 380, 0, "#ef201b38");
    box(0, i, 324, 24, 0, "#ef201b38");
  }
  for (let y = 0; y < 380; y += 30) box(309, y - 15, 30, 30, 15, cream);
  box(815, 10, 115, 360, 0, red);
  ctx.restore();
  ctx.drawImage(cat, 12, 22, 315, 336);
  const center = 562;
  box(center - 132, 55, 264, 46, 23, red);
  label(text.recipient, center, 86, '500 23px "Noto Sans Thai"', "white", 236);
  label(text.cafe, center, 185, "700 74px Fredoka", red);
  label(text.offer, center, 253, '500 42px "Noto Sans Thai"', ink);
  if (text.note) {
    label(text.note, center, 316, '500 20px "Noto Sans Thai"', ink);
  } else {
    // A little bow between the gold rules.
    ctx.save();
    ctx.translate(center, 307);
    for (let side = 0; side < 2; side++) {
      ctx.scale(-1, 1);
      box(39, -1, 85, 2, 1, "#e9af42");
      box(129, -3, 6, 6, 3, "#e9af42");
      ctx.beginPath();
      ctx.moveTo(3, 0);
      ctx.bezierCurveTo(27, -26, 27, 26, 3, 0);
      ctx.fillStyle = red;
      ctx.fill();
    }
    ctx.restore();
    box(center - 7, 300, 14, 14, 7, cream);
    box(center - 5, 302, 10, 10, 5, red);
  }
  ctx.strokeStyle = red;
  ctx.lineWidth = 3;
  ctx.setLineDash([7, 7]);
  ctx.beginPath();
  ctx.moveTo(803, 12);
  ctx.lineTo(803, 368);
  ctx.stroke();
  ctx.save();
  ctx.translate(874, 190);
  ctx.rotate(-Math.PI / 2);
  label(text.stub, 0, -12, "700 26px Fredoka", cream, 305);
  for (let i = 0; i < 77; i++)
    box(-151 + i * 4, 5, i % 3 === 0 ? 3 : 1.5, 26, 0, cream);
  ctx.restore();
  ctx.globalCompositeOperation = "destination-out";
  for (const y of [0, 380]) {
    ctx.beginPath();
    ctx.arc(803, y, 20, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.globalCompositeOperation = "source-over";
}
export function Ticket({ close }: { close: () => void }) {
  const ref = useRef<HTMLCanvasElement>(null!);
  const [ready, setReady] = useState(false);
  useEffect(() => {
    drawTicket(ref.current).then(() => setReady(true));
  }, []);
  function download() {
    const link = document.createElement("a");
    link.href = ref.current.toDataURL("image/png");
    link.download = "cartoon-cafe-2027.png";
    link.click();
  }
  return (
    <div className="veil coupon" role="dialog" aria-label={text.cafe}>
      <h2 lang="th">
        <Sparkles aria-hidden="true" />
        {redeem}
        <Sparkles aria-hidden="true" />
      </h2>
      <canvas
        ref={ref}
        width="1880"
        height="760"
        role="img"
        aria-label={Object.values(text).join(" ")}
      />
      <div>
        <button className="primary" disabled={!ready} onClick={download}>
          <Download size={18} />
          Save PNG
        </button>
        <button onClick={close}>
          <X size={18} />
          Close ticket
        </button>
      </div>
    </div>
  );
}
