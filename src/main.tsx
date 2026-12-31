import {
  Component,
  useEffect,
  useReducer,
  useState,
  type ReactNode,
} from "react";
import { createRoot } from "react-dom/client";
import { Canvas } from "@react-three/fiber";
import {
  ChevronRight,
  Smartphone,
  Ticket as TicketIcon,
  Gamepad2,
  MailOpen,
  PawPrint,
  Play,
  RotateCcw,
  Settings,
  SkipForward,
  Volume2,
  VolumeX,
  X,
} from "lucide-react";
import { Ticket } from "./Ticket";
import { Scene } from "./game/Scene";
import { Game } from "./game/physics";
import { copy } from "./content";
import { Sky } from "./Sky";
import { Controls } from "./Controls";
import { sound, unlock, playMusic, silence } from "./audio";
import "@fontsource/fredoka/latin-600.css";
import "@fontsource/fredoka/latin-700.css";
import "@fontsource/nunito/latin-700.css";
import "@fontsource/noto-sans-thai/thai-500.css";
import "./style.css";

function Letter({ game: g }: { game?: Game }) {
  return (
    <div className="veil">
      <article className="letter panel">
        <MailOpen size={34} />
        <h2>{copy.greeting}</h2>
        <section lang="th">
          {copy.letter.map((p) => (
            <p key={p}>{p}</p>
          ))}
        </section>
        <p>{copy.signature}</p>
        {g && (
          <div className="actions">
            <button className="primary" onClick={() => g.enter("finished")}>
              Close letter
            </button>
            {/* <button onClick={() => g.enter("cinematic")}>
              Watch fireworks again
            </button>
            <button onClick={() => g.enter("title")}>Replay journey</button> */}
          </div>
        )}
      </article>
    </div>
  );
}
function Fallback() {
  const [open, set] = useState(false);
  return open ? (
    <Letter />
  ) : (
    <div className="veil">
      <div className="panel">
        <h2>Cartoon’s Journey to 2027</h2>
        <p>
          The adventure needs WebGL 2. You can still read your greeting here.
        </p>
        <button className="primary" onClick={() => set(true)}>
          Open the Letter
        </button>
      </div>
    </div>
  );
}
class Boundary extends Component<{ children: ReactNode }> {
  state = { failed: false };
  static getDerivedStateFromError() {
    return { failed: true };
  }
  render() {
    return this.state.failed ? <Fallback /> : this.props.children;
  }
}
function Title({ start, help }: { start: () => void; help: () => void }) {
  return (
    <>
      <header className="logo">
        <h1>
          <span className="name">
            Cartoon’s
            <PawPrint className="paw" fill="currentColor" />
          </span>
          <span className="journey">
            Journey to <b>2027</b>
          </span>
        </h1>
        <p>{copy.tagline}</p>
      </header>
      <div className="start">
        <button className="primary begin" onClick={start}>
          <Play fill="currentColor" />
          Start Journey
        </button>
        {/* <button className="help" onClick={help}>
          <Gamepad2 />
          How to play
        </button> */}
      </div>
    </>
  );
}
function Intro({ game: g }: { game: Game }) {
  const [i, set] = useState(0);
  return (
    <>
      <button className="skip" onClick={() => g.enter("playing")}>
        Skip intro <SkipForward size={17} />
      </button>
      <div className="story">
        <p lang="th">{copy.opening[i]}</p>
        <button
          className="primary"
          onClick={() => (i === 3 ? g.enter("playing") : set(i + 1))}
        >
          {i === 3 ? "Begin the Journey" : "Next"} <ChevronRight size={19} />
        </button>
      </div>
    </>
  );
}
function Cinema({ game: g }: { game: Game }) {
  const [tick, set] = useState(0);
  useEffect(() => {
    const timer = setInterval(() => set(Math.floor(g.time)), 80);
    return () => clearInterval(timer);
  }, [g]);
  return (
    <>
      <button className="skip" onClick={() => g.enter("envelopeReady")}>
        Skip <SkipForward size={17} />
      </button>
      {tick < 12 && (
        <h2 className={"count " + (tick < 3 ? "number" : "")}>
          {tick < 3 ? 3 - tick : copy.greeting}
        </h2>
      )}
    </>
  );
}
function Hud({ game: g }: { game: Game }) {
  const [message, set] = useState(true);
  useEffect(() => {
    set(true);
    const timer = setTimeout(() => set(false), 4400);
    return () => clearTimeout(timer);
  }, [g.stage]);
  return (
    <>
      <div className="progress">
        <PawPrint size={20} fill="currentColor" />
        {g.stage + 1} / {copy.stages.length}
      </div>
      {g.phase === "playing" ? (
        <>
          {message && (
            <p className="notice" lang="th">
              {g.stage > 0 && (
                <span className="saved" lang="en">
                  Checkpoint saved
                </span>
              )}
              {copy.stages[g.stage]}
            </p>
          )}
          {message && g.stage === 2 && (
            <div lang="th" className="tutorial">
              {copy.rails}
            </div>
          )}
          {g.tutorial && (
            <div className="tutorial">
              <span className="desktop">
                WASD or arrows to move · Space to jump
              </span>
              <span className="mobile">Drag to move · Tap Jump</span>
            </div>
          )}
        </>
      ) : g.gift ? (
        <button className="primary open" onClick={() => g.open()}>
          {g.gift === "ticket" ? (
            <>
              <TicketIcon size={22} />
              Open café ticket
            </>
          ) : (
            <>
              <MailOpen size={22} />
              Open the Letter
            </>
          )}
        </button>
      ) : g.phase === "envelopeReady" ? (
        <p className="notice" lang="th">
          {copy.prompt}
        </p>
      ) : (
        <div className="finish">
          <button onClick={() => g.enter("cinematic")}>
            Watch fireworks again
          </button>
          <button onClick={() => g.enter("title")}>Replay journey</button>
        </div>
      )}
      <Controls game={g} />
    </>
  );
}
function App() {
  const [lost, setLost] = useState(false);
  const [g] = useState(() => new Game());
  const [, refresh] = useReducer((n) => n + 1, 0);
  const [dialog, setDialog] = useState<"settings" | "help" | null>(null);
  const [reduced, setReduced] = useState(
    () => matchMedia("(prefers-reduced-motion: reduce)").matches,
  );
  const [muted, setMute] = useState(false);
  const [portrait] = useState(() =>
    matchMedia("(orientation: portrait) and (any-pointer: coarse)"),
  );
  const [rotate, setRotate] = useState(portrait.matches);
  useEffect(() => {
    function change() {
      g.clear();
      setRotate(portrait.matches);
    }
    portrait.addEventListener("change", change);
    return () => portrait.removeEventListener("change", change);
  }, [g, portrait]);
  g.paused = rotate || !!dialog || lost;
  const p = g.phase;
  g.onChange = refresh;
  g.sound = muted ? () => {} : sound;
  function modal(value: typeof dialog) {
    g.clear();
    g.paused = rotate || !!value;
    setDialog(value);
  }
  useEffect(() => {
    function down(e: KeyboardEvent) {
      if (e.code === "Escape") {
        modal(null);
        return;
      }
      if (g.paused || !g.active) return;
      if (
        e.code === "Space" &&
        e.target instanceof HTMLButtonElement &&
        e.target.matches(":focus-visible")
      )
        return;
      if (e.code === "Space") {
        e.preventDefault();
        if (!e.repeat) g.jump();
      } else if (e.code === "KeyE") g.open();
      else g.keys.add(e.code);
    }
    function up(e: KeyboardEvent) {
      g.keys.delete(e.code);
    }
    function clear() {
      g.clear();
    }
    function visibility() {
      clear();
      if (document.hidden) silence();
      else if (!muted && g.phase !== "title") {
        unlock();
        playMusic();
      }
    }
    window.addEventListener("keydown", down);
    window.addEventListener("keyup", up);
    window.addEventListener("blur", clear);
    document.addEventListener("visibilitychange", visibility);
    return () => {
      window.removeEventListener("keydown", down);
      window.removeEventListener("keyup", up);
      window.removeEventListener("blur", clear);
      document.removeEventListener("visibilitychange", visibility);
    };
  }, [g, muted]);
  if (lost) return <Fallback />;
  return (
    <main data-phase={p} className={reduced ? "reduced" : ""}>
      <Sky />
      <Canvas
        dpr={[1, 1.5]}
        gl={{ antialias: true, alpha: true }}
        camera={{ position: [0, 3, 9], fov: 36 }}
        onCreated={({ gl }) =>
          gl.domElement.addEventListener(
            "webglcontextlost",
            () => {
              g.paused = true;
              silence();
              setLost(true);
            },
            { once: true },
          )
        }
      >
        <Scene game={g} reduced={reduced} />
      </Canvas>
      {rotate && (
        <div role="alert" className="veil rotate">
          <div>
            <Smartphone size={78} />
            <h2>Rotate your phone</h2>
            <p lang="th">{copy.rotate}</p>
          </div>
        </div>
      )}
      <div className="ui" inert={!!dialog || rotate}>
        {(p === "title" || g.active) && (
          <div className="tools">
            <button
              aria-label={muted ? "Enable sound" : "Mute sound"}
              onClick={(e) => {
                e.currentTarget.blur();
                if (muted) {
                  unlock();
                  playMusic();
                } else silence();
                setMute(!muted);
              }}
            >
              {muted ? <VolumeX /> : <Volume2 />}
            </button>
            <button aria-label="Settings" onClick={() => modal("settings")}>
              <Settings />
            </button>
          </div>
        )}
        {p === "title" && (
          <Title
            start={() => {
              if (!muted) {
                unlock();
                playMusic();
              }
              g.enter("intro");
            }}
            help={() => modal("help")}
          />
        )}
        {p === "intro" && <Intro game={g} />}
        {g.active && <Hud key={g.phase} game={g} />}
        {p === "cinematic" && <Cinema game={g} />}
        {p === "ticketOpen" && <Ticket close={() => g.enter("finished")} />}
        {p === "letterOpen" && <Letter game={g} />}
      </div>
      {dialog && !rotate && (
        <div className="veil" onClick={() => modal(null)}>
          <section
            role="dialog"
            aria-modal="true"
            className="panel"
            onClick={(e) => e.stopPropagation()}
          >
            <button
              autoFocus
              aria-label="Close"
              className="close"
              onClick={() => modal(null)}
            >
              <X />
            </button>
            {dialog === "help" ? (
              <>
                <Gamepad2 size={40} />
                <h2>How to play</h2>
                <p>
                  Follow the arrows up, down and sideways. Avoid the lava and
                  aim for the light circles on the stars. Jump over
                  red-and-white rails.
                </p>
                <p>
                  Drag the left joystick to walk. Keep moving and tap Jump near
                  the edge.
                </p>
                <p>
                  On a keyboard, use WASD or the arrow keys and press Space to
                  jump.
                </p>
                <p>Each stage saves a checkpoint. Try as often as you like!</p>
              </>
            ) : (
              <>
                <Settings size={36} />
                <h2>Settings</h2>
                <label>
                  <input
                    type="checkbox"
                    checked={reduced}
                    onChange={() => setReduced(!reduced)}
                  />{" "}
                  Reduced motion
                </label>
                {g.active && (
                  <button
                    onClick={() => {
                      g.reset();
                      modal(null);
                    }}
                  >
                    <RotateCcw size={18} />
                    Back to checkpoint
                  </button>
                )}
                <button onClick={() => modal("help")}>
                  <Gamepad2 size={20} />
                  How to play
                </button>
                {g.active && (
                  <button
                    onClick={() => {
                      g.enter("title");
                      modal(null);
                    }}
                  >
                    Return to title
                  </button>
                )}
              </>
            )}
            <button className="primary" onClick={() => modal(null)}>
              {g.active ? "Resume" : "Got it"}
            </button>
          </section>
        </div>
      )}
    </main>
  );
}
createRoot(document.getElementById("root")!).render(
  <Boundary>
    {document.createElement("canvas").getContext("webgl2") ? (
      <App />
    ) : (
      <Fallback />
    )}
  </Boundary>,
);
