import { useEffect, useRef, useState } from "react";
import "./App.css";

type Frame = {
  image: string;
  label: string;
  card: string | null; // null = intro frame, no card
};

const FRAMES: Frame[] = [
  { image: "/frame-1.png", label: "01 / WHO I AM", card: null },
  { image: "/frame-2.png", label: "02 / EXP — CURRENT", card: "/card-2.png" },
  { image: "/frame-3.png", label: "03 / EXP — 2025", card: "/card-3.png" },
  { image: "/frame-4.png", label: "04 / EXP — 2024", card: "/card-4.png" },
  { image: "/frame-5.png", label: "05 / EDUCATION", card: "/card-5.png" },
  { image: "/frame-6.png", label: "06 / CONTACT", card: "/card-6.png" },
];

const POINT_MS = 1500; // how long the pointing pose lasts after he arrives
const SPRITE_RATIO = 150 / 338; // width / height of one walk pose

const INTRO = {
  label: "01 / WHO I AM",
  title: "Harshit Kaundilya",
  subtitle: "Sales • Copywriting • Positioning",
  summary:
    "I help businesses get found locally, turn organic attention into leads, and write clear copy that moves people to take action. Based in Patna, Bihar.",
  points: [
    "Writing: Copywriting, Blog & Campaign Copy",
    "Design & CMS: Figma, Canva, CapCut, WordPress",
    "AI Tools: ChatGPT, Claude AI, Arena AI/image",
    "Analytics: MS Excel, Google Search Console (GSC), Semrush",
  ],
};

export default function App() {
  const spaceRef = useRef<HTMLDivElement>(null);
  const trackRef = useRef<HTMLDivElement>(null);
  const avatarRef = useRef<HTMLDivElement>(null);
  const lastY = useRef(0);
  const stopTimer = useRef<number | null>(null);
  const pointTimer = useRef<number | null>(null);
  const lastHere = useRef<number>(-1);

  const [lightsOn, setLightsOn] = useState(false);
  const [litIndex, setLitIndex] = useState(0);
  const [activeCard, setActiveCard] = useState<number | null>(null);
  const [walking, setWalking] = useState(false);
  const [pointing, setPointing] = useState(false);
  const [facingLeft, setFacingLeft] = useState(false);
  const [introOpen, setIntroOpen] = useState(false);

  useEffect(() => {
    let frame = 0;

    const update = () => {
      frame = 0;
      const space = spaceRef.current;
      const track = trackRef.current;
      const avatar = avatarRef.current;
      if (!space || !track || !avatar) return;

      const y = window.scrollY;
      const maxY = Math.max(1, space.offsetHeight - window.innerHeight);
      const progress = Math.min(1, Math.max(0, y / maxY));

      // His x position, from the standing pose width so it doesn't shift when he points.
      const ar = avatar.getBoundingClientRect();
      const charX = ar.left + (ar.height * SPRITE_RATIO) / 2;

      // Scroll the gallery until the LAST frame's centre reaches him,
      // so every frame, including Contact, can pass in front of him.
      const slots = Array.from(track.children) as HTMLElement[];
      const lastSlot = slots[slots.length - 1];
      const lastCenter = lastSlot.offsetLeft + lastSlot.offsetWidth / 2;
      const travel = Math.max(0, lastCenter - charX);
      track.style.transform = `translate3d(${-progress * travel}px, 0, 0)`;

      // Each frame's box on screen (after the move above).
      const boxes = slots.map((child) => {
        const btn = child.querySelector(".frame") as HTMLElement | null;
        return (btn ?? child).getBoundingClientRect();
      });

      // Frame closest to him (drives the lit lamp).
      let nearest = 0;
      let nearestDist = Infinity;
      boxes.forEach((b, i) => {
        const d = Math.abs(b.left + b.width / 2 - charX);
        if (d < nearestDist) {
          nearestDist = d;
          nearest = i;
        }
      });
      setLitIndex(nearest);

      // He is "at" a card frame whenever his position is inside that frame's box.
      const here = FRAMES.findIndex(
        (f, i) => f.card !== null && charX >= boxes[i].left && charX <= boxes[i].right
      );
      setActiveCard(here === -1 ? null : here);

      // Entering a card frame: point once. Leaving all card frames: reset.
      if (here !== lastHere.current) {
        lastHere.current = here;
        if (here !== -1) {
          setPointing(true);
          if (pointTimer.current) window.clearTimeout(pointTimer.current);
          pointTimer.current = window.setTimeout(() => setPointing(false), POINT_MS);
        }
      }

      if (y !== lastY.current) {
        setFacingLeft(y < lastY.current);
        lastY.current = y;
        setWalking(true);
        if (stopTimer.current) window.clearTimeout(stopTimer.current);
        stopTimer.current = window.setTimeout(() => setWalking(false), 180);
      }
    };

    const onChange = () => {
      if (!frame) frame = requestAnimationFrame(update);
    };

    update();
    window.addEventListener("scroll", onChange, { passive: true });
    window.addEventListener("resize", onChange);

    return () => {
      window.removeEventListener("scroll", onChange);
      window.removeEventListener("resize", onChange);
      cancelAnimationFrame(frame);
      if (stopTimer.current) window.clearTimeout(stopTimer.current);
      if (pointTimer.current) window.clearTimeout(pointTimer.current);
    };
  }, []);

  useEffect(() => {
    if (!introOpen) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setIntroOpen(false);
    };
    document.body.style.overflow = "hidden";
    window.addEventListener("keydown", onKey);
    return () => {
      document.body.style.overflow = "";
      window.removeEventListener("keydown", onKey);
    };
  }, [introOpen]);

  return (
    <div className={`room ${lightsOn ? "lights-on" : "lights-off"}`}>
      <div className="scroll-space" ref={spaceRef}>
        <div className="stage">
          <div className="wall" />
          <div className="floor" />

          <header className="topbar">
            <p className="hint">Scroll to walk · Click a frame to inspect</p>
            <button
              className="lights-btn"
              aria-pressed={lightsOn}
              onClick={() => setLightsOn((v) => !v)}
            >
              {lightsOn ? "Lights: ON" : "Lights: OFF"}
            </button>
          </header>

          <div className="track" ref={trackRef}>
            {FRAMES.map((f, i) => (
<div
  key={f.image}
  className={`slot ${i === litIndex ? "lit" : ""} ${activeCard === i ? "card-open" : ""}`}
>                 <div className="lamp" />
                <button
                  className="frame"
                  onClick={() => {
                    if (f.card === null) setIntroOpen(true);
                  }}
                  aria-label={f.label}
                >
                  <img src={f.image} alt="" draggable={false} />
                </button>
                {activeCard === i && f.card && (
                  <div className="card-reveal">
                    <img src={f.card} alt="" draggable={false} />
                  </div>
                )}
                <span className="slot-label">{f.label}</span>
              </div>
            ))}
          </div>

          <div
            ref={avatarRef}
            className={`avatar ${walking ? "walking" : ""} ${pointing ? "pointing" : ""} ${
              facingLeft ? "facing-left" : ""
            }`}
          >
            {pointing ? (
              <img className="point-img" src="/point.png" alt="" draggable={false} />
            ) : (
              <div className="sprite" />
            )}
          </div>
        </div>
      </div>

      {introOpen && (
        <div className="backdrop" onClick={() => setIntroOpen(false)}>
          <div className="modal" role="dialog" aria-modal="true" onClick={(e) => e.stopPropagation()}>
            <button className="close" onClick={() => setIntroOpen(false)} aria-label="Close">
              ×
            </button>
            <p className="modal-label">{INTRO.label}</p>
            <h2>{INTRO.title}</h2>
            <p className="modal-sub">{INTRO.subtitle}</p>
            <p>{INTRO.summary}</p>
            <ul>
              {INTRO.points.map((p) => (
                <li key={p}>{p}</li>
              ))}
            </ul>
          </div>
        </div>
      )}
    </div>
  );
}