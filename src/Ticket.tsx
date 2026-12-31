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
  box(0, 0, 940, 380, 32, "#ff94af");
  box(10, 10, 920, 360, 24, "#fff6e9");
  ctx.save();
  ctx.beginPath();
  ctx.roundRect(10, 10, 920, 360, 24);
  ctx.clip();
  for (let j = 0; j < 12; j++)
    for (let i = 0; i < 11; i++)
      if ((i + j) % 2 === 0) box(i * 32, j * 32, 32, 32, 0, "#ffe0df");
  ctx.beginPath();
  ctx.ellipse(354, 190, 70, 290, 0, 0, Math.PI * 2);
  ctx.fillStyle = "#fff6e9";
  ctx.fill();
  box(803, 10, 127, 360, 0, "#ffe0e7");
  ctx.restore();
  ctx.drawImage(cat, 20, 22, 310, 332);
  const top = text.note ? 53 : 80;
  box(423, top, 252, 42, 21, "#ffdae3");
  label(text.recipient, 549, top + 29, '500 23px "Noto Sans Thai"', "#9a365e");
  label(text.cafe, 549, top + 122, "700 68px Fredoka", "#ba3866");
  label(text.offer, 549, top + 198, '500 42px "Noto Sans Thai"', "#552f4a");
  if (text.note)
    label(text.note, 549, top + 257, '500 20px "Noto Sans Thai"', "#935473");
  ctx.strokeStyle = "#ee94ae";
  ctx.lineWidth = 3;
  ctx.setLineDash([7, 7]);
  ctx.beginPath();
  ctx.moveTo(803, 12);
  ctx.lineTo(803, 368);
  ctx.stroke();
  ctx.save();
  ctx.translate(867, 190);
  ctx.rotate(-Math.PI / 2);
  label(text.stub, 0, -12, "700 26px Fredoka", "#a22f57", 305);
  for (let i = 0; i < 77; i++)
    box(-151 + i * 4, 5, i % 3 === 0 ? 3 : 1.5, 26, 0, "#8a4661");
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
