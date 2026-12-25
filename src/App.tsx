import { useEffect, useRef, useState } from "react";
import "./App.css";

type Exhibit = {
  label: string;
  title: string;
  subtitle: string;
  image: string;
  summary: string;
  points: string[];
  contact?: boolean;
};

const EMAIL = "theharshitroy.in@gmail.com";

const EXHIBITS: Exhibit[] = [
  {
    label: "01 / WHO I AM",
    title: "Harshit Kaundilya",
    subtitle: "Sales • Copywriting • Positioning",
    image: "/frame-1.png",
    summary:
      "I help businesses get found locally, turn organic attention into leads, and write clear copy that moves people to take action. Based in Patna, Bihar.",
    points: [
      "Writing: Copywriting, Blog & Campaign Copy",
      "Design & CMS: Figma, Canva, CapCut, WordPress",
      "AI Tools: ChatGPT, Claude AI, Arena AI/image",
      "Analytics: MS Excel, Google Search Console (GSC), Semrush",
    ],
  },
  {
    label: "02 / EXP — CURRENT",
    title: "Chapterfeed Learning Space Pvt Ltd",
    subtitle: "Digital Marketing Executive • March 2026 – Present",
    image: "/frame-2.png",
    summary:
      "Driving local visibility, organic social trust, and lead conversion for an educational institute without relying on paid ads.",
    points: [
      "Manage GMB and local search presence so nearby students and parents can find the institute.",
      "Plan and publish organic social media content to build trust and awareness.",
      "Create clear stage-by-stage CTAs (follow, enquire, book a demo, visit).",
      "Follow up with leads and enquiries to move them from interest to action.",
    ],
  },
  {
    label: "03 / EXP — 2025",
    title: "Webzyro Technologies",
    subtitle: "Content Marketing Executive • Jan 2025 – Sept 2025",
    image: "/frame-3.png",
    summary:
      "Helped small businesses rank higher on Google and convert local searchers with SEO content, GMB optimization, and clean creatives.",
    points: [
      "Managed and optimized GMB profiles—updating info, responding to reviews, and boosting engagement.",
      "Created SEO-focused content to help small businesses rank on targeted keywords in Google SERPs.",
      "Used ChatGPT daily with structured prompts for customer-focused content ideation.",
      "Designed creatives in Figma and Canva optimized for clarity, readability, and strong CTAs.",
    ],
  },
  {
    label: "04 / EXP — 2024",
    title: "Elysian Corptech",
    subtitle: "Digital Marketing Intern • July 2024 – Jan 2025",
    image: "/frame-4.png",
    summary:
      "Built foundational B2B content, keyword research, and persuasive email copywriting experience.",
    points: [
      "Wrote B2B blogs addressing real industry pain points.",
      "Conducted keyword research using AnswerThePublic for LinkedIn ad campaigns and blogs.",
      "Applied the AIDA framework (Attention, Interest, Desire, Action) for email marketing campaigns.",
    ],
  },
  {
    label: "05 / EDUCATION",
    title: "Academic Background",
    subtitle: "Patliputra University • Gyan Niketan",
    image: "/frame-5.png",
    summary: "Commerce graduate based in Patna, Bihar.",
    points: [
      "Bachelor of Commerce — Patliputra University (Sept 2020 – July 2023)",
      "12th Class (Intermediate) — Gyan Niketan (April 2019 – May 2020)",
      "10th Class (Matriculation) — Gyan Niketan (April 2017 – May 2018)",
    ],
  },
  {
    label: "06 / CONTACT",
    title: "Let's Talk",
    subtitle: "Available for roles, copywriting & growth work",
    image: "/frame-6.png",
    summary: "Reach out directly via email.",
    points: [],
    contact: true,
  },
];

export default function App() {
  const spaceRef = useRef<HTMLDivElement>(null);
  const trackRef = useRef<HTMLDivElement>(null);
  const lastY = useRef(0);
  const stopTimer = useRef<number | null>(null);

  const [lightsOn, setLightsOn] = useState(false);
  const [litIndex, setLitIndex] = useState(0);
  const [openIndex, setOpenIndex] = useState<number | null>(null);
  const [walking, setWalking] = useState(false);
  const [facingLeft, setFacingLeft] = useState(false);
  useEffect(() => {
    let frame = 0;

    const update = () => {
      frame = 0;
      const space = spaceRef.current;
      const track = trackRef.current;
      if (!space || !track) return;

      const y = window.scrollY;
      const maxY = Math.max(1, space.offsetHeight - window.innerHeight);
      const progress = Math.min(1, Math.max(0, y / maxY));

      const maxX = Math.max(0, track.scrollWidth - window.innerWidth);
      track.style.transform = `translate3d(${-progress * maxX}px, 0, 0)`;

      const center = window.innerWidth / 2;
      let best = 0;
      let bestDist = Infinity;
      Array.from(track.children).forEach((child, i) => {
        const r = (child as HTMLElement).getBoundingClientRect();
        const dist = Math.abs(r.left + r.width / 2 - center);
        if (dist < bestDist) {
          bestDist = dist;
          best = i;
        }
      });
      setLitIndex(best);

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
    };
  }, []);

  useEffect(() => {
    if (openIndex === null) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setOpenIndex(null);
      if (e.key === "ArrowRight")
        setOpenIndex((i) => (i === null ? i : Math.min(EXHIBITS.length - 1, i + 1)));
      if (e.key === "ArrowLeft")
        setOpenIndex((i) => (i === null ? i : Math.max(0, i - 1)));
    };
    document.body.style.overflow = "hidden";
    window.addEventListener("keydown", onKey);
    return () => {
      document.body.style.overflow = "";
      window.removeEventListener("keydown", onKey);
    };
  }, [openIndex]);

  const active = openIndex !== null ? EXHIBITS[openIndex] : null;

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
            {EXHIBITS.map((e, i) => (
              <div key={e.title} className={`slot ${i === litIndex ? "lit" : ""}`}>
                <div className="lamp" />
                <button
                  className="frame"
                  onClick={() => setOpenIndex(i)}
                  aria-label={`Open ${e.title}`}
                >
                  <img src={e.image} alt={e.title} draggable={false} />
                </button>
                <span className="slot-label">{e.label}</span>
              </div>
            ))}
          </div>

<div className={`avatar ${walking ? "walking" : ""} ${facingLeft ? "facing-left" : ""}`}>
  <div className="sprite" />
</div>        </div>
      </div>

      {active && openIndex !== null && (
        <div className="backdrop" onClick={() => setOpenIndex(null)}>
          <div
            className="modal"
            role="dialog"
            aria-modal="true"
            aria-labelledby="exhibit-title"
            onClick={(e) => e.stopPropagation()}
          >
            <button className="close" onClick={() => setOpenIndex(null)} aria-label="Close">
              ×
            </button>
            <img className="modal-img" src={active.image} alt="" />
            <p className="modal-label">{active.label}</p>
            <h2 id="exhibit-title">{active.title}</h2>
            <p className="modal-sub">{active.subtitle}</p>
            <p>{active.summary}</p>
            {active.points.length > 0 && (
              <ul>
                {active.points.map((p) => (
                  <li key={p}>{p}</li>
                ))}
              </ul>
            )}
            {active.contact && (
              <a className="mail" href={`mailto:${EMAIL}`}>
                {EMAIL}
              </a>
            )}
            <div className="modal-nav">
              <button disabled={openIndex === 0} onClick={() => setOpenIndex(openIndex - 1)}>
                ← Previous
              </button>
              <button
                disabled={openIndex === EXHIBITS.length - 1}
                onClick={() => setOpenIndex(openIndex + 1)}
              >
                Next →
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}