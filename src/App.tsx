import { useCallback, useEffect, useRef, useState } from "react";
import { Briefcase, GraduationCap, Mail, PenLine, Search } from "lucide-react";
import "./App.css";

const EMAIL = "theharshitroy.in@gmail.com";
const PHONE_HREF = "+917667224326";
const PHONE_DISPLAY = "+91 76672 24326";
const LINKEDIN_URL = "https://www.linkedin.com/in/harshit-roy-marketing";
const SCROLL_PER_FRAME = 520;
const POINT_MS = 1400;

const RAIL_LABELS = [
  "About",
  "ChapterFeed",
  "Webzyro",
  "Elysian",
  "Samples",
  "Education",
  "Contact",
];

const SAMPLE_TEARDOWNS = [
  {
    id: "aida",
    label: "AIDA Cold Email",
    before:
      "Hi, I am reaching out from a SaaS marketing team. We help companies grow their online presence and generate more leads. Would you be free for a quick call sometime this week to learn more?",
    after:
      "Subject: Quick fix for missed demo requests\n\nNoticed your pricing page gets visitors asking how onboarding works—with no quick FAQ above the CTA.\n\nA 3-line reassurance block usually removes the main hesitation before booking a call.\n\nWant me to draft two quick versions you can test this week? (No call needed.)",
    note: "Illustrative template written in the AIDA structure (Attention → Interest → Desire → Action). Swap in a real published email sample or metric when ready.",
  },
  {
    id: "gmb",
    label: "GMB Local Hook",
    before:
      "Welcome to our clinic. We provide the best services with experienced staff. Visit us today for affordable quality care.",
    after:
      "Same-week dental appointments in Boring Road, Patna — clear pricing shared upfront before you visit. Open Mon–Sat, 10 AM–7 PM. Tap Call or Directions to check today’s open slot.",
    note: "Illustrative Local SEO rewrite pairing city/neighborhood intent keywords with concrete hours and a friction-free action cue.",
  },
  {
    id: "funnel",
    label: "Organic Funnel CTA",
    before: "Like, share, and follow for more tips! Link in bio.",
    after:
      "Step 1 (Post): 1 specific pain point + 3-bullet teardown.\nStep 2 (Comment/DM CTA): “Comment FUNNEL and I’ll send the 1-page checklist.”\nStep 3 (Follow-up): Short check-in 24h later offering a 10-min walkthrough → Visit / Demo.",
    note: "Illustrative organic funnel blueprint mirroring Follow → Demo → Visit without paid ad spend.",
  },
];

export default function App() {
  const trackRef = useRef<HTMLDivElement>(null);
  const tilesRef = useRef<HTMLDivElement>(null);
  const viewportRef = useRef<HTMLElement>(null);
  const closeBtnRef = useRef<HTMLButtonElement>(null);
  const lastFocusedRef = useRef<HTMLElement | null>(null);

  const centerOffsetsRef = useRef<number[]>([]);
  const maxVirtualRef = useRef(1);
  const targetVirtualRef = useRef(0);
  const currentVirtualRef = useRef(0);
  const rafRef = useRef<number | null>(null);
  const walkStopRef = useRef<number | null>(null);
  const pointTimerRef = useRef<number | null>(null);
  const toastTimerRef = useRef<number | null>(null);
  const activeIdxRef = useRef(0);
  const lastArrivedRef = useRef(0);
  const dragRef = useRef({ active: false, dragged: false, startX: 0, startY: 0, origin: 0 });
  const modalIdxRef = useRef<number | null>(null);

  const [lightsOn, setLightsOn] = useState(false);
  const [activeIndex, setActiveIndex] = useState(0);
  const [progressPct, setProgressPct] = useState(0);
  const [walking, setWalking] = useState(false);
  const [pointing, setPointing] = useState(false);
  const [facingLeft, setFacingLeft] = useState(false);
  const [modalIndex, setModalIndex] = useState<number | null>(null);
  const [sampleIndex, setSampleIndex] = useState(0);
  const [toastMsg, setToastMsg] = useState<string | null>(null);

  const [inqName, setInqName] = useState("");
  const [inqTopic, setInqTopic] = useState("Full-time Role");
  const [inqMsg, setInqMsg] = useState("");

  useEffect(() => {
    modalIdxRef.current = modalIndex;
  }, [modalIndex]);

  const showToast = useCallback((msg: string) => {
    setToastMsg(msg);
    if (toastTimerRef.current) window.clearTimeout(toastTimerRef.current);
    toastTimerRef.current = window.setTimeout(() => setToastMsg(null), 2200);
  }, []);

  const copyEmail = useCallback(async () => {
    try {
      await navigator.clipboard.writeText(EMAIL);
      showToast(`Copied: ${EMAIL}`);
    } catch {
      const ta = document.createElement("textarea");
      ta.value = EMAIL;
      ta.style.position = "fixed";
      ta.style.opacity = "0";
      document.body.appendChild(ta);
      ta.select();
      document.execCommand("copy");
      ta.remove();
      showToast(`Copied: ${EMAIL}`);
    }
  }, [showToast]);

  const renderCamera = useCallback((delta: number) => {
    const track = trackRef.current;
    const offsets = centerOffsetsRef.current;
    if (!track || !offsets.length) return;

    const maxV = maxVirtualRef.current;
    const cur = currentVirtualRef.current;
    const progress = cur / maxV;
    const floatIdx = progress * (offsets.length - 1);
    const i0 = Math.floor(floatIdx);
    const i1 = Math.min(offsets.length - 1, i0 + 1);
    const frac = floatIdx - i0;
    const tx = offsets[i0] + (offsets[i1] - offsets[i0]) * frac;

    track.style.transform = `translate3d(${-tx}px, 0, 0)`;
    if (tilesRef.current) {
      tilesRef.current.style.setProperty("--tile-offset", `${-(tx * 0.65) % 132}px`);
    }
    setProgressPct(progress * 100);

    const nearest = Math.round(floatIdx);
    if (nearest !== activeIdxRef.current) {
      activeIdxRef.current = nearest;
      setActiveIndex(nearest);
      if (nearest !== 0 && nearest !== lastArrivedRef.current) {
        lastArrivedRef.current = nearest;
        setPointing(true);
        if (pointTimerRef.current) window.clearTimeout(pointTimerRef.current);
        pointTimerRef.current = window.setTimeout(() => setPointing(false), POINT_MS);
      }
    }

    if (Math.abs(delta) > 0.6) {
      setFacingLeft(delta < 0);
      setWalking(true);
      if (walkStopRef.current) window.clearTimeout(walkStopRef.current);
      walkStopRef.current = window.setTimeout(() => setWalking(false), 180);
    }
  }, []);

  const startLoop = useCallback(() => {
    if (rafRef.current !== null) return;
    const tick = () => {
      const diff = targetVirtualRef.current - currentVirtualRef.current;
      if (Math.abs(diff) < 0.35) {
        currentVirtualRef.current = targetVirtualRef.current;
        renderCamera(diff);
        rafRef.current = null;
        return;
      }
      const step = diff * 0.14;
      currentVirtualRef.current += step;
      renderCamera(step);
      rafRef.current = requestAnimationFrame(tick);
    };
    rafRef.current = requestAnimationFrame(tick);
  }, [renderCamera]);

  const setTarget = useCallback(
    (next: number) => {
      targetVirtualRef.current = Math.max(0, Math.min(maxVirtualRef.current, next));
      startLoop();
    },
    [startLoop]
  );

  const goToFrame = useCallback(
    (index: number) => {
      const clamped = Math.max(0, Math.min(RAIL_LABELS.length - 1, index));
      setTarget(clamped * SCROLL_PER_FRAME);
    },
    [setTarget]
  );

  const openModal = useCallback(
    (index: number) => {
      lastFocusedRef.current = document.activeElement as HTMLElement | null;
      goToFrame(index);
      setModalIndex(index);
      window.setTimeout(() => closeBtnRef.current?.focus(), 40);
    },
    [goToFrame]
  );

  const closeModal = useCallback(() => {
    setModalIndex(null);
    lastFocusedRef.current?.focus();
  }, []);

  // Measure exact viewport-centered offsets on mount & resize
  useEffect(() => {
    const computeLayout = () => {
      const track = trackRef.current;
      if (!track) return;
      const slots = Array.from(track.children) as HTMLElement[];
      if (!slots.length) return;
      const vw = window.innerWidth;
      track.style.paddingLeft = `${Math.max(24, (vw - slots[0].offsetWidth) / 2)}px`;
      track.style.paddingRight = `${Math.max(24, (vw - slots[slots.length - 1].offsetWidth) / 2)}px`;
      centerOffsetsRef.current = slots.map((s) => s.offsetLeft + s.offsetWidth / 2 - vw / 2);
      maxVirtualRef.current = Math.max(1, (slots.length - 1) * SCROLL_PER_FRAME);
      targetVirtualRef.current = Math.min(maxVirtualRef.current, Math.max(0, targetVirtualRef.current));
      currentVirtualRef.current = Math.min(maxVirtualRef.current, Math.max(0, currentVirtualRef.current));
      renderCamera(0);
    };

    computeLayout();
    window.addEventListener("resize", computeLayout);
    return () => {
      window.removeEventListener("resize", computeLayout);
      if (rafRef.current !== null) cancelAnimationFrame(rafRef.current);
      if (walkStopRef.current) window.clearTimeout(walkStopRef.current);
      if (pointTimerRef.current) window.clearTimeout(pointTimerRef.current);
      if (toastTimerRef.current) window.clearTimeout(toastTimerRef.current);
    };
  }, [renderCamera]);

  // Wheel & keyboard listeners
  useEffect(() => {
    const onWheel = (e: WheelEvent) => {
      if (modalIdxRef.current !== null) return;
      const delta = Math.abs(e.deltaX) > Math.abs(e.deltaY) ? e.deltaX : e.deltaY;
      if (delta === 0) return;
      e.preventDefault();
      setTarget(targetVirtualRef.current + delta * 1.15);
    };

    const onKey = (e: KeyboardEvent) => {
      const mIdx = modalIdxRef.current;
      if (e.key === "Escape" && mIdx !== null) {
        closeModal();
        return;
      }
      if (mIdx !== null) {
        if (e.key === "ArrowLeft" && mIdx > 0) openModal(mIdx - 1);
        else if (e.key === "ArrowRight" && mIdx < RAIL_LABELS.length - 1) openModal(mIdx + 1);
        return;
      }
      const tag = document.activeElement?.tagName ?? "";
      if (/INPUT|TEXTAREA|SELECT/.test(tag)) return;
      if (e.key === "ArrowRight" || e.key === "ArrowDown" || e.key === "PageDown") {
        e.preventDefault();
        goToFrame(activeIdxRef.current + 1);
      } else if (e.key === "ArrowLeft" || e.key === "ArrowUp" || e.key === "PageUp") {
        e.preventDefault();
        goToFrame(activeIdxRef.current - 1);
      } else if (e.key === "Home") {
        e.preventDefault();
        goToFrame(0);
      } else if (e.key === "End") {
        e.preventDefault();
        goToFrame(RAIL_LABELS.length - 1);
      }
    };

    window.addEventListener("wheel", onWheel, { passive: false });
    window.addEventListener("keydown", onKey);
    return () => {
      window.removeEventListener("wheel", onWheel);
      window.removeEventListener("keydown", onKey);
    };
  }, [closeModal, goToFrame, openModal, setTarget]);

  // Pointer drag / touch swipe
  const onPointerDown = (e: React.PointerEvent<HTMLElement>) => {
    if ((e.target as HTMLElement).closest("a, button.inline-btn")) return;
    dragRef.current = {
      active: true,
      dragged: false,
      startX: e.clientX,
      startY: e.clientY,
      origin: targetVirtualRef.current,
    };
    if (e.pointerType === "mouse") viewportRef.current?.classList.add("is-dragging");
  };

  useEffect(() => {
    const onMove = (e: PointerEvent) => {
      const d = dragRef.current;
      if (!d.active) return;
      const dx = e.clientX - d.startX;
      const dy = e.clientY - d.startY;
      const move = Math.abs(dx) >= Math.abs(dy) ? dx : dy;
      if (Math.abs(move) > 6) d.dragged = true;
      if (d.dragged) setTarget(d.origin - move * 1.45);
    };

    const endDrag = () => {
      if (!dragRef.current.active) return;
      dragRef.current.active = false;
      viewportRef.current?.classList.remove("is-dragging");
      window.setTimeout(() => {
        dragRef.current.dragged = false;
      }, 60);
    };

    window.addEventListener("pointermove", onMove);
    window.addEventListener("pointerup", endDrag);
    window.addEventListener("pointercancel", endDrag);
    return () => {
      window.removeEventListener("pointermove", onMove);
      window.removeEventListener("pointerup", endDrag);
      window.removeEventListener("pointercancel", endDrag);
    };
  }, [setTarget]);

  const handleFrameClick = (idx: number) => {
    if (dragRef.current.dragged) return;
    openModal(idx);
  };

  const handleInquirySubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const subject = encodeURIComponent(`${inqTopic} — from ${inqName.trim()}`);
    const body = encodeURIComponent(`Hi Harshit,\n\n${inqMsg.trim()}\n\nBest,\n${inqName.trim()}`);
    window.location.href = `mailto:${EMAIL}?subject=${subject}&body=${body}`;
    showToast("Opening email draft...");
  };

  const avatarOffset = activeIndex === 0 ? 150 : 0;
  const activeSample = SAMPLE_TEARDOWNS[sampleIndex];

  const renderModalContent = (idx: number) => {
    switch (idx) {
      case 0:
        return {
          label: "01 / WHO I AM",
          title: "Harshit Kaundilya",
          sub: "Sales · Copywriting · Positioning · Based in Patna, Bihar",
          body: (
            <>
              <p>
                I help businesses get found locally, turn organic attention into inbound leads, and
                write clear, persuasive copy that moves readers to take action.
              </p>
              <div className="modal-section-title">Core Capabilities</div>
              <div className="modal-grid">
                <div className="modal-stat">
                  <div className="modal-stat-k">Writing</div>
                  <div className="modal-stat-v">
                    Copywriting, SEO blogs, AIDA email sequences &amp; campaign copy
                  </div>
                </div>
                <div className="modal-stat">
                  <div className="modal-stat-k">Design &amp; CMS</div>
                  <div className="modal-stat-v">Figma, Canva, CapCut &amp; WordPress</div>
                </div>
                <div className="modal-stat">
                  <div className="modal-stat-k">AI Workflows</div>
                  <div className="modal-stat-v">ChatGPT, Claude AI &amp; AI image/ideation tools</div>
                </div>
                <div className="modal-stat">
                  <div className="modal-stat-k">Analytics &amp; SEO</div>
                  <div className="modal-stat-v">
                    MS Excel, Google Search Console (GSC) &amp; Semrush
                  </div>
                </div>
              </div>
              <p className="sample-note">
                Tip: Use the bottom rail (01–07) or arrow keys to walk directly to any exhibit.
              </p>
            </>
          ),
        };
      case 1:
        return {
          label: "02 / EXPERIENCE · CURRENT",
          title: "ChapterFeed",
          sub: "Digital Marketing Executive · Mar 2026 – Present",
          body: (
            <>
              <p>
                Owning organic acquisition and local search visibility with a lean zero-ad funnel
                focused on turning content viewers into qualified conversations.
              </p>
              <div className="modal-section-title">Key Responsibilities</div>
              <ul className="modal-bullets">
                <li>
                  Manage Google Business Profile (GMB) listings to strengthen local search
                  visibility and map discovery.
                </li>
                <li>
                  Plan and publish organic social content designed to build trust without relying on
                  paid ads.
                </li>
                <li>
                  Architect clear funnel CTAs guiding prospects through{" "}
                  <strong>Follow → Demo → Visit</strong>.
                </li>
                <li>
                  Follow up promptly with warm leads to answer objections and drive conversions.
                </li>
              </ul>
              <div className="tag-row">
                {["GMB", "Organic Content", "Lead Funnels", "Sales Follow-Up", "ChatGPT"].map(
                  (t) => (
                    <span className="tag" key={t}>
                      {t}
                    </span>
                  )
                )}
              </div>
            </>
          ),
        };
      case 2:
        return {
          label: "03 / EXPERIENCE · 2025",
          title: "Webzyro",
          sub: "Content Marketing Executive · Jan 2025 – Sep 2025",
          body: (
            <>
              <p>
                Combined local SEO fundamentals, SERP-driven article writing, and fast visual
                execution to improve client discoverability and engagement.
              </p>
              <div className="modal-section-title">Key Responsibilities</div>
              <ul className="modal-bullets">
                <li>
                  Created and optimized client Google Business Profiles (GMB) to improve engagement
                  and local ranking signals.
                </li>
                <li>
                  Researched target SERP keywords and drafted structured SEO articles matched to
                  search intent.
                </li>
                <li>
                  Used AI tools to accelerate topic ideation, outline building, and first-draft
                  speed.
                </li>
                <li>Designed social media and campaign creatives in Figma and Canva.</li>
              </ul>
              <div className="tag-row">
                {["Local SEO", "GMB", "SERP Articles", "Figma", "Canva", "ChatGPT"].map((t) => (
                  <span className="tag" key={t}>
                    {t}
                  </span>
                ))}
              </div>
            </>
          ),
        };
      case 3:
        return {
          label: "04 / EXPERIENCE · 2024",
          title: "Elysian",
          sub: "Digital Marketing Intern · Jul 2024 – Jan 2025",
          body: (
            <>
              <p>
                Built core B2B SaaS writing instincts—pairing buyer pain-point research with
                structured direct-response email copywriting.
              </p>
              <div className="modal-section-title">Key Responsibilities</div>
              <ul className="modal-bullets">
                <li>
                  Wrote B2B blog articles addressing real SaaS buyer pain points and evaluation
                  questions.
                </li>
                <li>
                  Ran keyword research using AnswerThePublic to guide both ad copy and long-form
                  blog topics.
                </li>
                <li>
                  Applied the AIDA framework (Attention, Interest, Desire, Action) to write email
                  campaigns.
                </li>
              </ul>
              <div className="tag-row">
                {["B2B Blogs", "AnswerThePublic", "AIDA Framework", "Email Copy"].map((t) => (
                  <span className="tag" key={t}>
                    {t}
                  </span>
                ))}
              </div>
            </>
          ),
        };
      case 4:
        return {
          label: "05 / INTERACTIVE WORK SAMPLES",
          title: "Copy & Funnel Playbook",
          sub: "Before / after frameworks showing how I structure clarity and action",
          body: (
            <>
              <div className="sample-tabs" role="tablist" aria-label="Copywriting sample teardowns">
                {SAMPLE_TEARDOWNS.map((s, i) => (
                  <button
                    key={s.id}
                    type="button"
                    role="tab"
                    aria-selected={sampleIndex === i}
                    className={`sample-tab ${sampleIndex === i ? "active" : ""}`}
                    onClick={() => setSampleIndex(i)}
                  >
                    {s.label}
                  </button>
                ))}
              </div>
              <div className="compare-grid">
                <div className="compare-box">
                  <div className="compare-badge">Before · Generic</div>
                  <div>{activeSample.before}</div>
                </div>
                <div className="compare-box after">
                  <div className="compare-badge">After · Action-First</div>
                  <div>{activeSample.after}</div>
                </div>
              </div>
              <p className="sample-note">{activeSample.note}</p>
            </>
          ),
        };
      case 5:
        return {
          label: "06 / EDUCATION & TOOLKIT",
          title: "Background & Stack",
          sub: "Academic foundation + daily marketing toolchain",
          body: (
            <>
              <div className="modal-section-title" style={{ marginTop: 0 }}>
                Education
              </div>
              <div className="edu-stack">
                <div className="edu-item">
                  <div className="edu-school">
                    <span>Patliputra University</span>
                    <span className="edu-year">Sep 2020 – Jul 2023</span>
                  </div>
                  <div className="edu-degree">Bachelor of Commerce (B.Com)</div>
                </div>
                <div className="edu-item">
                  <div className="edu-school">
                    <span>Gyan Niketan</span>
                    <span className="edu-year">Apr 2019 – May 2020</span>
                  </div>
                  <div className="edu-degree">12th Class (Intermediate)</div>
                </div>
                <div className="edu-item">
                  <div className="edu-school">
                    <span>Gyan Niketan</span>
                    <span className="edu-year">Apr 2017 – May 2018</span>
                  </div>
                  <div className="edu-degree">10th Class (Matriculation)</div>
                </div>
              </div>
              <div className="modal-section-title">Core Stack</div>
              <div className="tag-row">
                {[
                  "Copywriting",
                  "Content Strategy",
                  "Social Media",
                  "Claude AI",
                  "ChatGPT",
                  "AI Prompting",
                  "Figma",
                  "Canva",
                  "CapCut",
                  "WordPress",
                  "GSC",
                  "Semrush",
                  "MS Excel",
                ].map((t) => (
                  <span className="tag" key={t}>
                    {t}
                  </span>
                ))}
              </div>
            </>
          ),
        };
      default:
        return {
          label: "07 / CONTACT",
          title: "Let's Talk",
          sub: "Open to full-time roles, freelance copy, and collaborations",
          body: (
            <>
              <div className="contact-links">
                <a className="contact-row" href={`mailto:${EMAIL}`}>
                  <div className="contact-meta">
                    <span className="contact-label">Email</span>
                    <span className="contact-val">{EMAIL}</span>
                  </div>
                  <span className="contact-arrow" aria-hidden="true">
                    ↗
                  </span>
                </a>
                <a className="contact-row" href={`tel:${PHONE_HREF}`}>
                  <div className="contact-meta">
                    <span className="contact-label">Phone</span>
                    <span className="contact-val">{PHONE_DISPLAY}</span>
                  </div>
                  <span className="contact-arrow" aria-hidden="true">
                    ↗
                  </span>
                </a>
                <a
                  className="contact-row"
                  href={LINKEDIN_URL}
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  <div className="contact-meta">
                    <span className="contact-label">LinkedIn</span>
                    <span className="contact-val">linkedin.com/in/harshit-roy-marketing</span>
                  </div>
                  <span className="contact-arrow" aria-hidden="true">
                    ↗
                  </span>
                </a>
              </div>
              <div className="contact-action-bar">
                <button type="button" className="inline-btn" onClick={copyEmail}>
                  Copy Email Address
                </button>
                <a className="inline-btn secondary" href={`mailto:${EMAIL}`}>
                  Open Mail App ↗
                </a>
              </div>
              <form className="inquiry-form" onSubmit={handleInquirySubmit}>
                <div className="modal-section-title" style={{ margin: "0 0 2px" }}>
                  Quick Message Draft (opens your email app)
                </div>
                <div className="field-row">
                  <div className="field">
                    <label htmlFor="inqName">Your Name</label>
                    <input
                      id="inqName"
                      type="text"
                      placeholder="e.g. Priya Sharma"
                      value={inqName}
                      onChange={(e) => setInqName(e.target.value)}
                      required
                    />
                  </div>
                  <div className="field">
                    <label htmlFor="inqTopic">Topic</label>
                    <select
                      id="inqTopic"
                      value={inqTopic}
                      onChange={(e) => setInqTopic(e.target.value)}
                    >
                      <option>Full-time Role</option>
                      <option>Copywriting Project</option>
                      <option>Local SEO / GMB Audit</option>
                      <option>General Collaboration</option>
                    </select>
                  </div>
                </div>
                <div className="field">
                  <label htmlFor="inqMsg">Message</label>
                  <textarea
                    id="inqMsg"
                    placeholder="Share a quick overview of the role or project..."
                    value={inqMsg}
                    onChange={(e) => setInqMsg(e.target.value)}
                    required
                  />
                </div>
                <button type="submit" className="inline-btn">
                  Prepare Email Draft ↗
                </button>
              </form>
            </>
          ),
        };
    }
  };

  const activeModal = modalIndex !== null ? renderModalContent(modalIndex) : null;

  return (
    <div className={`room ${lightsOn ? "lights-on" : "lights-off"}`}>
      <div className="stage">
        <div className="wall" aria-hidden="true" />
        <div className="baseboard" aria-hidden="true" />
        <div className="floor" aria-hidden="true">
          <div className="floor-tiles" ref={tilesRef} />
        </div>

        <header className="topbar">
          <div className="topbar-left">
            <button
              type="button"
              className="monogram"
              onClick={() => goToFrame(0)}
              aria-label="Return to frame 01"
            >
              <span>HK</span>
              <span className="monogram-dot" aria-hidden="true" />
            </button>
            <span className="hint hint-desktop">
              Scroll or drag to walk · Click any frame to inspect
            </span>
            <span className="hint hint-mobile">Scroll · Tap frame</span>
          </div>
          <div className="topbar-actions">
            <button type="button" className="pill-btn cta-top" onClick={() => goToFrame(6)}>
              Contact ↗
            </button>
            <button
              type="button"
              className="pill-btn lights-toggle"
              aria-pressed={lightsOn}
              onClick={() => setLightsOn((v) => !v)}
            >
              <span className="light-bulb" aria-hidden="true" />
              <span>{lightsOn ? "Lights: ON" : "Lights: OFF"}</span>
            </button>
          </div>
        </header>

        <main
          className="gallery-viewport"
          ref={viewportRef}
          onPointerDown={onPointerDown}
          aria-label="Portfolio Gallery"
        >
          <div className="track" ref={trackRef}>
            {/* 01 / WHO I AM */}
            <section
              className={`slot ${activeIndex === 0 ? "lit" : ""}`}
              data-reveal="false"
              aria-label="Frame 01: Who I Am"
            >
              <div className="lamp-wrap" aria-hidden="true">
                <div className="lamp-bar" />
                <div className="lamp-cone" />
              </div>
              <button
                type="button"
                className="frame"
                onClick={() => handleFrameClick(0)}
                aria-label="Inspect Frame 01: Harshit Kaundilya — Who I Am"
              >
                <div className="face face-cover">
                  <div className="cover-top">
                    <span>01 / WHO I AM</span>
                    <span>PATNA, IN</span>
                  </div>
                  <div className="cover-center">
                    <h1 className="hero-name">
                      Harshit
                      <br />
                      Kaundilya
                    </h1>
                    <span className="red-mark" aria-hidden="true" />
                    <p className="cover-sub">Sales · Copywriting · Positioning</p>
                  </div>
                  <div className="cover-foot">
                    <span>Open to work</span>
                    <span className="inspect-badge">Inspect ↗</span>
                  </div>
                </div>
              </button>
              <span className="slot-label">01 / Who I Am</span>
            </section>

            {/* 02 / CHAPTERFEED */}
            <section
              className={`slot ${activeIndex === 1 ? "lit" : ""}`}
              data-reveal="true"
              aria-label="Frame 02: ChapterFeed"
            >
              <div className="lamp-wrap" aria-hidden="true">
                <div className="lamp-bar" />
                <div className="lamp-cone" />
              </div>
              <button
                type="button"
                className="frame"
                onClick={() => handleFrameClick(1)}
                aria-label="Inspect Frame 02: ChapterFeed"
              >
                <div className="face face-cover">
                  <div className="cover-top">
                    <span>02 / EXP — CURRENT</span>
                    <span>2026</span>
                  </div>
                  <div className="cover-center">
                    <Briefcase className="cover-glyph" strokeWidth={1.6} aria-hidden="true" />
                    <h2 className="cover-title">ChapterFeed</h2>
                    <span className="red-mark" aria-hidden="true" />
                    <p className="cover-sub">GMB · Organic Funnel · Lead Follow-Up</p>
                  </div>
                  <div className="cover-foot">
                    <span>Mar 2026 – Present</span>
                    <span className="inspect-badge">Inspect ↗</span>
                  </div>
                </div>
                <div className="face face-detail">
                  <div className="detail-head">
                    <div className="detail-kicker">
                      <span>02 / EXP</span>
                      <span>Mar 2026 – Present</span>
                    </div>
                    <h2 className="detail-title">ChapterFeed</h2>
                    <p className="detail-role">Digital Marketing Executive</p>
                    <div className="detail-rule" aria-hidden="true" />
                    <ul className="detail-list">
                      <li>Manage Google Business Profile (GMB) and local search visibility.</li>
                      <li>Plan organic social content built for reach with zero paid ads.</li>
                      <li>Structure funnel CTAs from follow → demo → site visit.</li>
                      <li>Follow up with inbound leads to move conversations to conversion.</li>
                    </ul>
                    <div className="tag-row">
                      <span className="tag">GMB</span>
                      <span className="tag">Organic Content</span>
                      <span className="tag">Lead Funnels</span>
                      <span className="tag">ChatGPT</span>
                    </div>
                  </div>
                  <div className="detail-foot">
                    <span>Click for role breakdown</span>
                    <span className="inspect-badge">Full View ↗</span>
                  </div>
                </div>
              </button>
              <span className="slot-label">02 / ChapterFeed</span>
            </section>

            {/* 03 / WEBZYRO */}
            <section
              className={`slot ${activeIndex === 2 ? "lit" : ""}`}
              data-reveal="true"
              aria-label="Frame 03: Webzyro"
            >
              <div className="lamp-wrap" aria-hidden="true">
                <div className="lamp-bar" />
                <div className="lamp-cone" />
              </div>
              <button
                type="button"
                className="frame"
                onClick={() => handleFrameClick(2)}
                aria-label="Inspect Frame 03: Webzyro"
              >
                <div className="face face-cover">
                  <div className="cover-top">
                    <span>03 / EXP — 2025</span>
                    <span>2025</span>
                  </div>
                  <div className="cover-center">
                    <Search className="cover-glyph" strokeWidth={1.6} aria-hidden="true" />
                    <h2 className="cover-title">Webzyro</h2>
                    <span className="red-mark" aria-hidden="true" />
                    <p className="cover-sub">Local SEO · AI Ideation · Figma Creatives</p>
                  </div>
                  <div className="cover-foot">
                    <span>Jan 2025 – Sep 2025</span>
                    <span className="inspect-badge">Inspect ↗</span>
                  </div>
                </div>
                <div className="face face-detail">
                  <div className="detail-head">
                    <div className="detail-kicker">
                      <span>03 / EXP</span>
                      <span>Jan 2025 – Sep 2025</span>
                    </div>
                    <h2 className="detail-title">Webzyro</h2>
                    <p className="detail-role">Content Marketing Executive</p>
                    <div className="detail-rule" aria-hidden="true" />
                    <ul className="detail-list">
                      <li>Optimized client GMB profiles to boost local discovery and engagement.</li>
                      <li>Targeted high-intent SERP keywords when drafting SEO articles.</li>
                      <li>Used AI workflows to accelerate topic ideation and outlining.</li>
                      <li>Designed campaign creatives in Figma and Canva.</li>
                    </ul>
                    <div className="tag-row">
                      <span className="tag">Local SEO</span>
                      <span className="tag">GMB</span>
                      <span className="tag">Figma</span>
                      <span className="tag">Canva</span>
                      <span className="tag">ChatGPT</span>
                    </div>
                  </div>
                  <div className="detail-foot">
                    <span>Click for role breakdown</span>
                    <span className="inspect-badge">Full View ↗</span>
                  </div>
                </div>
              </button>
              <span className="slot-label">03 / Webzyro</span>
            </section>

            {/* 04 / ELYSIAN */}
            <section
              className={`slot ${activeIndex === 3 ? "lit" : ""}`}
              data-reveal="true"
              aria-label="Frame 04: Elysian"
            >
              <div className="lamp-wrap" aria-hidden="true">
                <div className="lamp-bar" />
                <div className="lamp-cone" />
              </div>
              <button
                type="button"
                className="frame"
                onClick={() => handleFrameClick(3)}
                aria-label="Inspect Frame 04: Elysian"
              >
                <div className="face face-cover">
                  <div className="cover-top">
                    <span>04 / EXP — 2024</span>
                    <span>2024</span>
                  </div>
                  <div className="cover-center">
                    <PenLine className="cover-glyph" strokeWidth={1.6} aria-hidden="true" />
                    <h2 className="cover-title">Elysian</h2>
                    <span className="red-mark" aria-hidden="true" />
                    <p className="cover-sub">B2B Blogs · Keyword Research · AIDA Emails</p>
                  </div>
                  <div className="cover-foot">
                    <span>Jul 2024 – Jan 2025</span>
                    <span className="inspect-badge">Inspect ↗</span>
                  </div>
                </div>
                <div className="face face-detail">
                  <div className="detail-head">
                    <div className="detail-kicker">
                      <span>04 / EXP</span>
                      <span>Jul 2024 – Jan 2025</span>
                    </div>
                    <h2 className="detail-title">Elysian</h2>
                    <p className="detail-role">Digital Marketing Intern</p>
                    <div className="detail-rule" aria-hidden="true" />
                    <ul className="detail-list">
                      <li>Wrote B2B blog articles addressing core SaaS buyer pain points.</li>
                      <li>Conducted keyword research for both paid ad copy and organic posts.</li>
                      <li>Applied the AIDA framework to structure outbound email campaigns.</li>
                    </ul>
                    <div className="tag-row">
                      <span className="tag">B2B Blogs</span>
                      <span className="tag">AnswerThePublic</span>
                      <span className="tag">AIDA</span>
                      <span className="tag">Email Copy</span>
                    </div>
                  </div>
                  <div className="detail-foot">
                    <span>Click for role breakdown</span>
                    <span className="inspect-badge">Full View ↗</span>
                  </div>
                </div>
              </button>
              <span className="slot-label">04 / Elysian</span>
            </section>

            {/* 05 / WORK SAMPLES */}
            <section
              className={`slot ${activeIndex === 4 ? "lit" : ""}`}
              data-reveal="true"
              aria-label="Frame 05: Work Samples"
            >
              <div className="lamp-wrap" aria-hidden="true">
                <div className="lamp-bar" />
                <div className="lamp-cone" />
              </div>
              <button
                type="button"
                className="frame"
                onClick={() => handleFrameClick(4)}
                aria-label="Inspect Frame 05: Interactive Copy Playbook"
              >
                <div className="face face-cover">
                  <div className="cover-top">
                    <span>05 / SAMPLES</span>
                    <span>INTERACTIVE</span>
                  </div>
                  <div className="cover-center">
                    <PenLine className="cover-glyph" strokeWidth={1.6} aria-hidden="true" />
                    <h2 className="cover-title">Samples</h2>
                    <span className="red-mark" aria-hidden="true" />
                    <p className="cover-sub">AIDA Email · GMB Hook · Funnel CTA</p>
                  </div>
                  <div className="cover-foot">
                    <span>Before / After</span>
                    <span className="inspect-badge">Open Lab ↗</span>
                  </div>
                </div>
                <div className="face face-detail">
                  <div className="detail-head">
                    <div className="detail-kicker">
                      <span>05 / SAMPLES</span>
                      <span>Before / After</span>
                    </div>
                    <h2 className="detail-title">Copy Playbook</h2>
                    <p className="detail-role">Framework demonstrations</p>
                    <div className="detail-rule" aria-hidden="true" />
                    <div className="sample-preview-list">
                      <div className="sample-mini">
                        <div className="sample-mini-top">
                          <span>01 · AIDA Email</span>
                          <span>Outbound</span>
                        </div>
                        <div className="sample-mini-title">Cold Outreach Pain-First Rewrite</div>
                        <div className="sample-mini-desc">
                          Turning generic intros into clear reply-worthy CTAs.
                        </div>
                      </div>
                      <div className="sample-mini">
                        <div className="sample-mini-top">
                          <span>02 · Local SEO</span>
                          <span>GMB</span>
                        </div>
                        <div className="sample-mini-title">Business Profile Hook &amp; Offer</div>
                        <div className="sample-mini-desc">
                          Intent keywords paired with action-first copy.
                        </div>
                      </div>
                      <div className="sample-mini">
                        <div className="sample-mini-top">
                          <span>03 · Organic Funnel</span>
                          <span>Social</span>
                        </div>
                        <div className="sample-mini-title">Follow → Demo → Visit Blueprint</div>
                        <div className="sample-mini-desc">
                          Zero-ad conversion path from post to lead call.
                        </div>
                      </div>
                    </div>
                  </div>
                  <div className="detail-foot">
                    <span>Interactive switcher inside</span>
                    <span className="inspect-badge">Compare ↗</span>
                  </div>
                </div>
              </button>
              <span className="slot-label">05 / Work Samples</span>
            </section>

            {/* 06 / EDUCATION */}
            <section
              className={`slot ${activeIndex === 5 ? "lit" : ""}`}
              data-reveal="true"
              aria-label="Frame 06: Education"
            >
              <div className="lamp-wrap" aria-hidden="true">
                <div className="lamp-bar" />
                <div className="lamp-cone" />
              </div>
              <button
                type="button"
                className="frame"
                onClick={() => handleFrameClick(5)}
                aria-label="Inspect Frame 06: Education and Toolkit"
              >
                <div className="face face-cover">
                  <div className="cover-top">
                    <span>06 / BACKGROUND</span>
                    <span>2017 – 2023</span>
                  </div>
                  <div className="cover-center">
                    <GraduationCap className="cover-glyph" strokeWidth={1.6} aria-hidden="true" />
                    <h2 className="cover-title">Education</h2>
                    <span className="red-mark" aria-hidden="true" />
                    <p className="cover-sub">Patliputra University · Gyan Niketan</p>
                  </div>
                  <div className="cover-foot">
                    <span>Degrees &amp; Stack</span>
                    <span className="inspect-badge">Inspect ↗</span>
                  </div>
                </div>
                <div className="face face-detail">
                  <div className="detail-head">
                    <div className="detail-kicker">
                      <span>06 / BACKGROUND</span>
                      <span>Toolkit</span>
                    </div>
                    <h2 className="detail-title">Education</h2>
                    <div className="detail-rule" aria-hidden="true" />
                    <div className="edu-stack">
                      <div className="edu-item">
                        <div className="edu-school">
                          <span>Patliputra University</span>
                          <span className="edu-year">2020–23</span>
                        </div>
                        <div className="edu-degree">Bachelor of Commerce (B.Com)</div>
                      </div>
                      <div className="edu-item">
                        <div className="edu-school">
                          <span>Gyan Niketan</span>
                          <span className="edu-year">2019–20</span>
                        </div>
                        <div className="edu-degree">12th Class (Intermediate)</div>
                      </div>
                      <div className="edu-item">
                        <div className="edu-school">
                          <span>Gyan Niketan</span>
                          <span className="edu-year">2017–18</span>
                        </div>
                        <div className="edu-degree">10th Class (Matriculation)</div>
                      </div>
                    </div>
                    <div className="tag-row">
                      <span className="tag">Copywriting</span>
                      <span className="tag">Claude AI</span>
                      <span className="tag">Figma</span>
                      <span className="tag">CapCut</span>
                      <span className="tag">GSC</span>
                      <span className="tag">Semrush</span>
                    </div>
                  </div>
                  <div className="detail-foot">
                    <span>Full skills matrix</span>
                    <span className="inspect-badge">Inspect ↗</span>
                  </div>
                </div>
              </button>
              <span className="slot-label">06 / Education</span>
            </section>

            {/* 07 / CONTACT */}
            <section
              className={`slot ${activeIndex === 6 ? "lit" : ""}`}
              data-reveal="true"
              aria-label="Frame 07: Contact"
            >
              <div className="lamp-wrap" aria-hidden="true">
                <div className="lamp-bar" />
                <div className="lamp-cone" />
              </div>
              <div
                className="frame"
                role="region"
                aria-label="Contact links"
                tabIndex={0}
                onClick={(e) => {
                  if ((e.target as HTMLElement).closest("a, button")) return;
                  handleFrameClick(6);
                }}
                onKeyDown={(e) => {
                  if (
                    (e.key === "Enter" || e.key === " ") &&
                    !(e.target as HTMLElement).closest("a, button")
                  ) {
                    e.preventDefault();
                    openModal(6);
                  }
                }}
              >
                <div className="face face-cover">
                  <div className="cover-top">
                    <span>07 / CONTACT</span>
                    <span>AVAILABLE</span>
                  </div>
                  <div className="cover-center">
                    <Mail className="cover-glyph" strokeWidth={1.6} aria-hidden="true" />
                    <h2 className="cover-title">Let's Talk</h2>
                    <span className="red-mark" aria-hidden="true" />
                    <p className="cover-sub">{EMAIL}</p>
                  </div>
                  <div className="cover-foot">
                    <span>Direct reach</span>
                    <span className="inspect-badge">Message ↗</span>
                  </div>
                </div>
                <div className="face face-detail">
                  <div className="detail-head">
                    <div className="detail-kicker">
                      <span>07 / CONTACT</span>
                      <span>Direct</span>
                    </div>
                    <h2 className="detail-title">Let's Talk</h2>
                    <p className="detail-role">Open to full-time roles &amp; collaborations</p>
                    <div className="detail-rule" aria-hidden="true" />
                    <div className="contact-links">
                      <a className="contact-row" href={`mailto:${EMAIL}`}>
                        <div className="contact-meta">
                          <span className="contact-label">Email</span>
                          <span className="contact-val">{EMAIL}</span>
                        </div>
                        <span className="contact-arrow" aria-hidden="true">
                          ↗
                        </span>
                      </a>
                      <a className="contact-row" href={`tel:${PHONE_HREF}`}>
                        <div className="contact-meta">
                          <span className="contact-label">Phone</span>
                          <span className="contact-val">{PHONE_DISPLAY}</span>
                        </div>
                        <span className="contact-arrow" aria-hidden="true">
                          ↗
                        </span>
                      </a>
                      <a
                        className="contact-row"
                        href={LINKEDIN_URL}
                        target="_blank"
                        rel="noopener noreferrer"
                      >
                        <div className="contact-meta">
                          <span className="contact-label">LinkedIn</span>
                          <span className="contact-val">linkedin.com/in/harshit-roy-marketing</span>
                        </div>
                        <span className="contact-arrow" aria-hidden="true">
                          ↗
                        </span>
                      </a>
                    </div>
                    <div className="contact-action-bar">
                      <button type="button" className="inline-btn" onClick={copyEmail}>
                        Copy Email
                      </button>
                      <button
                        type="button"
                        className="inline-btn secondary"
                        onClick={() => openModal(6)}
                      >
                        Write Note ↗
                      </button>
                    </div>
                  </div>
                  <div className="detail-foot">
                    <span>Replies within 24h</span>
                    <span className="inspect-badge">Patna · Remote</span>
                  </div>
                </div>
              </div>
              <span className="slot-label">07 / Contact</span>
            </section>
          </div>
        </main>

        {/* Dedicated floor lane using Harshit's real custom voxel sprites */}
        <div className="avatar-lane" aria-hidden="true">
          <div
                      className={`avatar ${walking ? "is-walking" : ""} ${
              pointing && !walking ? "pointing" : ""
            } ${facingLeft ? "facing-left" : ""}`}
            style={{ "--avatar-offset": `${avatarOffset}px` } as React.CSSProperties}
          >
            {pointing && !walking ? (
              <img
                className="avatar-point"
                src="/point.png"
                alt=""
                draggable={false}
                onError={() => setPointing(false)}
              />
            ) : (
              <div className="avatar-sprite" />
            )}
          </div>
        </div>

        <nav className="gallery-rail" aria-label="Jump to gallery frame">
          <div className="rail-nav">
            {RAIL_LABELS.map((label, i) => (
              <button
                key={label}
                type="button"
                className={`rail-btn ${activeIndex === i ? "active" : ""}`}
                aria-current={activeIndex === i ? "step" : undefined}
                onClick={() => goToFrame(i)}
              >
                <span>{String(i + 1).padStart(2, "0")}</span>
                <span className="rail-text">{label}</span>
              </button>
            ))}
          </div>
          <div className="rail-step-arrows">
            <button
              type="button"
              className="icon-btn"
              disabled={activeIndex === 0}
              onClick={() => goToFrame(activeIndex - 1)}
              aria-label="Previous frame"
            >
              ←
            </button>
            <button
              type="button"
              className="icon-btn"
              disabled={activeIndex === RAIL_LABELS.length - 1}
              onClick={() => goToFrame(activeIndex + 1)}
              aria-label="Next frame"
            >
              →
            </button>
          </div>
        </nav>

        <div className="progress-line" aria-hidden="true">
          <div className="progress-fill" style={{ width: `${progressPct}%` }} />
        </div>
      </div>

      {activeModal && modalIndex !== null && (
        <div className="modal-backdrop" onClick={closeModal}>
          <div
            className="modal"
            role="dialog"
            aria-modal="true"
            aria-labelledby="modalTitle"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="modal-top">
              <div>
                <p className="modal-label">{activeModal.label}</p>
                <h2 className="modal-title" id="modalTitle">
                  {activeModal.title}
                </h2>
                <p className="modal-sub">{activeModal.sub}</p>
              </div>
              <button
                ref={closeBtnRef}
                type="button"
                className="modal-close"
                onClick={closeModal}
                aria-label="Close modal"
              >
                ×
              </button>
            </div>
            <div className="modal-body">{activeModal.body}</div>
            <div className="modal-nav">
              <button
                type="button"
                className="pill-btn"
                disabled={modalIndex === 0}
                onClick={() => openModal(modalIndex - 1)}
              >
                ← Previous
              </button>
              <button
                type="button"
                className="pill-btn"
                disabled={modalIndex === RAIL_LABELS.length - 1}
                onClick={() => openModal(modalIndex + 1)}
              >
                Next →
              </button>
            </div>
          </div>
        </div>
      )}

      <div className={`toast ${toastMsg ? "show" : ""}`} role="status" aria-live="polite">
        {toastMsg ?? ""}
      </div>
    </div>
  );
}
