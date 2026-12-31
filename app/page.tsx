"use client";

import confetti from "canvas-confetti";
import { AnimatePresence, motion } from "framer-motion";
import { ArrowDown, ArrowUpRight, Check, Copy, MessageCircle, Music2, VolumeX } from "lucide-react";
import { useSearchParams } from "next/navigation";
import { useCallback, useEffect, useRef, useState } from "react";
import { Suspense } from "react";
import { gsap } from "gsap";

const sender = "Sai Patnam";

function FireworksCanvas() {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    const context = canvas?.getContext("2d");
    if (!canvas || !context) return;

    let frame = 0;
    let width = 0;
    let height = 0;
    let animationId = 0;
    const stars = Array.from({ length: 150 }, () => ({
      x: Math.random(),
      y: Math.random(),
      radius: Math.random() * 1.2 + 0.25,
      phase: Math.random() * Math.PI * 2,
      speed: Math.random() * 0.018 + 0.004,
    }));
    const sparks: Array<{
      x: number;
      y: number;
      lastX: number;
      lastY: number;
      vx: number;
      vy: number;
      life: number;
      color: string;
    }> = [];

    const resize = () => {
      const ratio = Math.min(window.devicePixelRatio || 1, 2);
      width = window.innerWidth;
      height = window.innerHeight;
      canvas.width = width * ratio;
      canvas.height = height * ratio;
      context.setTransform(ratio, 0, 0, ratio, 0, 0);
    };

    const burst = () => {
      const x = width * (0.14 + Math.random() * 0.72);
      const y = height * (0.1 + Math.random() * 0.36);
      const hue = [43, 37, 267, 190, 344][Math.floor(Math.random() * 5)];
      const particleCount = 62;
      for (let i = 0; i < particleCount; i += 1) {
        const angle = (Math.PI * 2 * i) / particleCount;
        const speed = 0.6 + Math.random() * 2.5;
        sparks.push({
          x,
          y,
          lastX: x,
          lastY: y,
          vx: Math.cos(angle) * speed,
          vy: Math.sin(angle) * speed,
          life: 68 + Math.random() * 48,
          color: `hsla(${hue}, 96%, ${hue === 267 ? 77 : 69}%,`,
        });
      }
      if (Math.random() > 0.56) {
        window.setTimeout(() => {
          const secondX = Math.min(width - 30, Math.max(30, x + (Math.random() - 0.5) * width * 0.28));
          const secondY = Math.max(35, y + (Math.random() - 0.5) * height * 0.15);
          for (let i = 0; i < 44; i += 1) {
            const angle = (Math.PI * 2 * i) / 44;
            const speed = 0.5 + Math.random() * 2;
            sparks.push({
              x: secondX,
              y: secondY,
              lastX: secondX,
              lastY: secondY,
              vx: Math.cos(angle) * speed,
              vy: Math.sin(angle) * speed,
              life: 60 + Math.random() * 35,
              color: `hsla(${hue === 43 ? 267 : 43}, 95%, 74%,`,
            });
          }
        }, 190);
      }
    };

    const draw = () => {
      frame += 1;
      context.clearRect(0, 0, width, height);
      for (const star of stars) {
        star.phase += star.speed;
        context.beginPath();
        context.arc(star.x * width, star.y * height, star.radius, 0, Math.PI * 2);
        context.fillStyle = `rgba(255, 237, 194, ${0.17 + (Math.sin(star.phase) + 1) * 0.24})`;
        context.fill();
      }
      if (frame % 118 === 0 && Math.random() > 0.18) burst();
      for (let i = sparks.length - 1; i >= 0; i -= 1) {
        const spark = sparks[i];
        spark.lastX = spark.x;
        spark.lastY = spark.y;
        spark.x += spark.vx;
        spark.y += spark.vy;
        spark.vy += 0.012;
        spark.life -= 1;
        const alpha = Math.max(0, spark.life / 116);
        context.beginPath();
        context.moveTo(spark.lastX, spark.lastY);
        context.lineTo(spark.x, spark.y);
        context.strokeStyle = `${spark.color} ${alpha})`;
        context.lineWidth = 1.6;
        context.shadowBlur = 12;
        context.shadowColor = "#ffd700";
        context.stroke();
        context.beginPath();
        context.arc(spark.x, spark.y, 1.4, 0, Math.PI * 2);
        context.fillStyle = `${spark.color} ${alpha})`;
        context.fill();
        context.shadowBlur = 0;
        if (spark.life <= 0) sparks.splice(i, 1);
      }
      animationId = window.requestAnimationFrame(draw);
    };

    resize();
    window.addEventListener("resize", resize);
    animationId = window.requestAnimationFrame(draw);
    return () => {
      window.cancelAnimationFrame(animationId);
      window.removeEventListener("resize", resize);
    };
  }, []);

  return <canvas ref={canvasRef} className="sky-canvas" aria-hidden="true" />;
}

function makeMusicUrl() {
  const sampleRate = 22050;
  const seconds = 16;
  const sampleCount = sampleRate * seconds;
  const bytes = new ArrayBuffer(44 + sampleCount * 2);
  const view = new DataView(bytes);
  const write = (offset: number, value: string) => {
    for (let i = 0; i < value.length; i += 1) view.setUint8(offset + i, value.charCodeAt(i));
  };
  write(0, "RIFF");
  view.setUint32(4, 36 + sampleCount * 2, true);
  write(8, "WAVE");
  write(12, "fmt ");
  view.setUint32(16, 16, true);
  view.setUint16(20, 1, true);
  view.setUint16(22, 1, true);
  view.setUint32(24, sampleRate, true);
  view.setUint32(28, sampleRate * 2, true);
  view.setUint16(32, 2, true);
  view.setUint16(34, 16, true);
  write(36, "data");
  view.setUint32(40, sampleCount * 2, true);
  const chords = [
    [130.81, 164.81, 196],
    [110, 130.81, 164.81],
    [87.31, 110, 130.81],
    [98, 123.47, 146.83],
  ];
  const melody = [
    523.25, 659.25, 783.99, 659.25, 587.33, 698.46, 880, 698.46,
    523.25, 783.99, 880, 1046.5, 783.99, 698.46, 659.25, 523.25,
    587.33, 698.46, 880, 698.46, 523.25, 659.25, 783.99, 659.25,
    493.88, 587.33, 739.99, 587.33, 523.25, 659.25, 783.99, 523.25,
  ];
  const beatDuration = 0.5;
  for (let i = 0; i < sampleCount; i += 1) {
    const time = i / sampleRate;
    const beat = Math.floor(time / beatDuration);
    const noteTime = time % beatDuration;
    const chord = chords[Math.floor(time / 4) % chords.length];
    const note = melody[beat % melody.length];
    const pluck = Math.exp(-noteTime * 4.2);
    const fadeIn = Math.min(1, time * 2);
    const fadeOut = Math.min(1, (seconds - time) * 2);
    const pad = chord.reduce(
      (sum, frequency) => sum + Math.sin(2 * Math.PI * frequency * time) * 0.075,
      0,
    );
    const bass = Math.sin(2 * Math.PI * (chord[0] / 2) * time) * 0.1;
    const bell =
      (Math.sin(2 * Math.PI * note * time) * 0.34 +
        Math.sin(2 * Math.PI * note * 2.76 * time) * 0.12) *
      pluck;
    const tone = (pad + bass + bell) * fadeIn * fadeOut;
    view.setInt16(44 + i * 2, Math.max(-1, Math.min(1, tone)) * 0.42 * 32767, true);
  }
  return URL.createObjectURL(new Blob([bytes], { type: "audio/wav" }));
}

function GreetingExperience() {
  const searchParams = useSearchParams();
  const [recipient, setRecipient] = useState("");
  const [draft, setDraft] = useState("");
  const [revealed, setRevealed] = useState(false);
  const [shareOpen, setShareOpen] = useState(false);
  const [copied, setCopied] = useState(false);
  const [musicOn, setMusicOn] = useState(false);
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const revealRef = useRef<HTMLDivElement>(null);
  const heroRef = useRef<HTMLDivElement>(null);

  const displayName = recipient.trim() || "you";
  const searchName = searchParams.get("to");

  useEffect(() => {
    const storedName = window.localStorage.getItem("new-year-recipient") || "";
    const name = searchName?.trim().slice(0, 48) || storedName;
    if (name) {
      setRecipient(name);
      setDraft(name);
    }
    if (window.localStorage.getItem("new-year-revealed") === "true") setRevealed(true);
  }, [searchName]);

  useEffect(() => {
    const timeline = gsap.timeline({ defaults: { ease: "power3.out" } });
    timeline
      .fromTo(".eyebrow", { y: 14, autoAlpha: 0 }, { y: 0, autoAlpha: 1, duration: 1 }, 0.35)
      .fromTo(".hero-year", { y: 54, autoAlpha: 0, scale: 0.94 }, { y: 0, autoAlpha: 1, scale: 1, duration: 1.45 }, 0.45)
      .fromTo(".hero-title", { y: 20, autoAlpha: 0 }, { y: 0, autoAlpha: 1, duration: 0.95 }, 1.05)
      .fromTo(".hero-rule", { scaleX: 0 }, { scaleX: 1, duration: 1 }, 1.28)
      .fromTo(".hero-caption", { y: 14, autoAlpha: 0 }, { y: 0, autoAlpha: 1, duration: 0.8 }, 1.42)
      .fromTo(".hero-cta", { y: 12, autoAlpha: 0 }, { y: 0, autoAlpha: 1, duration: 0.8 }, 1.62);
    return () => {
      timeline.kill();
    };
  }, []);

  useEffect(() => {
    const reveal = revealRef.current;
    if (!revealed || !reveal) return;
    const items = reveal.querySelectorAll(".wish-line");
    const timeline = gsap.fromTo(
      items,
      { y: 20, autoAlpha: 0 },
      { y: 0, autoAlpha: 1, stagger: 0.14, duration: 0.9, delay: 0.15, ease: "power3.out" },
    );
    return () => {
      timeline.kill();
    };
  }, [revealed]);

  useEffect(() => {
    if (!shareOpen) return;
    const closeOnEscape = (event: KeyboardEvent) => {
      if (event.key === "Escape") setShareOpen(false);
    };
    window.addEventListener("keydown", closeOnEscape);
    return () => window.removeEventListener("keydown", closeOnEscape);
  }, [shareOpen]);

  const celebrate = useCallback(() => {
    void confetti({
      particleCount: 105,
      spread: 72,
      startVelocity: 34,
      origin: { y: 0.68 },
      colors: ["#ffd700", "#f7e7ce", "#ffffff", "#b58eff"],
      ticks: 210,
      zIndex: 10,
    });
    window.setTimeout(() => {
      void confetti({
        particleCount: 55,
        spread: 115,
        startVelocity: 24,
        origin: { y: 0.62, x: 0.5 },
        colors: ["#ffd700", "#f7e7ce", "#b58eff"],
        ticks: 170,
        zIndex: 10,
      });
    }, 280);
  }, []);

  const beginGreeting = () => {
    const name = draft.trim();
    if (name) {
      setRecipient(name);
      window.localStorage.setItem("new-year-recipient", name);
    }
    window.localStorage.setItem("new-year-revealed", "true");
    setRevealed(true);
    celebrate();
  };

  const createShareLink = async () => {
    const url = new URL(window.location.href);
    if (recipient.trim()) url.searchParams.set("to", recipient.trim());
    else url.searchParams.delete("to");
    try {
      await navigator.clipboard.writeText(url.toString());
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2200);
    } catch {
      setShareOpen(true);
    }
  };

  const shareOnWhatsApp = () => {
    const url = new URL(window.location.href);
    const name = recipient.trim();
    if (name) url.searchParams.set("to", name);
    else url.searchParams.delete("to");
    const greeting = name ? `Happy New Year, ${name}!` : "Happy New Year!";
    const message = `${greeting} Sai Patnam has a little wish for you. Open your 2027 surprise: ${url.toString()}`;
    window.open(`https://wa.me/?text=${encodeURIComponent(message)}`, "_blank", "noopener,noreferrer");
  };

  const toggleMusic = () => {
    if (!audioRef.current) {
      audioRef.current = new Audio(makeMusicUrl());
      audioRef.current.loop = true;
      audioRef.current.volume = 0.28;
    }
    if (musicOn) {
      audioRef.current.pause();
      setMusicOn(false);
    } else {
      void audioRef.current.play().then(() => setMusicOn(true)).catch(() => setMusicOn(false));
    }
  };

  useEffect(
    () => () => {
      if (audioRef.current) {
        audioRef.current.pause();
        URL.revokeObjectURL(audioRef.current.src);
      }
    },
    [],
  );

  return (
    <main className="experience">
      <div className="ambient-glow ambient-glow-one" aria-hidden="true" />
      <div className="ambient-glow ambient-glow-two" aria-hidden="true" />
      <div className="ambient-glow ambient-glow-three" aria-hidden="true" />
      <div className="light-curtain" aria-hidden="true" />
      <FireworksCanvas />

      <header className="topbar">
        <a className="brand" href="#" aria-label="Sai Patnam's New Year greeting">
          <span className="brand-mark">S<span>.</span></span>
          <span className="brand-name">A little midnight magic</span>
        </a>
        <button
          className="sound-toggle"
          type="button"
          onClick={toggleMusic}
          aria-label={musicOn ? "Turn music off" : "Play music"}
          title={musicOn ? "Turn music off" : "Play music"}
        >
          {musicOn ? <Music2 size={15} strokeWidth={1.6} /> : <VolumeX size={15} strokeWidth={1.6} />}
          <span>{musicOn ? "SOUND ON" : "SOUND OFF"}</span>
        </button>
      </header>

      <div className="hero-layout" ref={heroRef}>
        <section className="hero">
          <div className="hero-ornament" aria-hidden="true">
            <span className="ornament-line" />
            <span className="ornament-star">✳</span>
            <span className="ornament-line" />
          </div>
          <p className="eyebrow"><span className="eyebrow-dot" /> A NEW CHAPTER BEGINS</p>
          <div className="hero-year-wrap">
            <span className="year-side-note">TWENTY<br />TWENTY<br />SEVEN</span>
            <h1 className="hero-year">2027</h1>
          </div>
          <h2 className="hero-title">Here&apos;s to <em>what&apos;s next.</em></h2>
          <div className="hero-rule" />
          <p className="hero-caption">
            A little starlight, a fresh beginning, <span>and a wish made just for {displayName}.</span>
          </p>
          <motion.button
            className="hero-cta"
            type="button"
            whileHover={{ scale: 1.035, y: -2 }}
            whileTap={{ scale: 0.98 }}
            onClick={() => {
              if (revealed) {
                setShareOpen(true);
                celebrate();
              } else if (recipient.trim()) {
                beginGreeting();
                setShareOpen(true);
              } else {
                setShareOpen(true);
              }
            }}
          >
            <span>{revealed ? "REVISIT YOUR WISH" : "OPEN YOUR WISH"}</span>
            <ArrowDown size={15} strokeWidth={1.6} />
          </motion.button>
          <div className="hero-footnote">MADE WITH A LITTLE EXTRA LOVE</div>
        </section>

        <motion.aside
          className="postcard"
          initial={{ opacity: 0, y: 24, rotateY: 8 }}
          animate={{ opacity: 1, y: 0, rotateY: 0 }}
          transition={{ duration: 1.2, delay: 1.05, ease: [0.2, 0.7, 0.2, 1] }}
        >
          <div className="postcard-shimmer" />
          <div className="postcard-top">
            <span className="postcard-kicker">A NOTE FOR THE NEW YEAR</span>
            <span className="postcard-seal">✳</span>
          </div>
          <div className="postcard-content">
            <p className="postcard-greeting">Dear <span>{displayName}</span>,</p>
            <p className="postcard-copy">May the little things<br />become the big things.</p>
            <p className="postcard-copy muted">The belly laughs. The slow mornings.<br />The plans that turn into stories.</p>
          </div>
          <div className="postcard-footer">
            <span className="postcard-from">With love, <span>{sender}</span></span>
            <span className="postcard-year">MMXXVII</span>
          </div>
        </motion.aside>
      </div>

      <footer className="page-footer">
        <span>WHEREVER THIS YEAR TAKES YOU, MAY IT TAKE YOU SOMEWHERE BEAUTIFUL.</span>
        <span className="footer-sparkle">✳</span>
        <span>01 — 01 — 2027</span>
      </footer>

      <AnimatePresence>
        {shareOpen && (
          <motion.div
            className="modal-backdrop"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setShareOpen(false)}
          >
            <motion.div
              className="wish-card"
              id="the-wish"
              role="dialog"
              aria-modal="true"
              aria-labelledby="wish-title"
              initial={{ opacity: 0, y: 18, scale: 0.96 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: 12, scale: 0.97 }}
              transition={{ duration: 0.4, ease: "easeOut" }}
              onClick={(event) => event.stopPropagation()}
            >
              <button className="modal-close" onClick={() => setShareOpen(false)} aria-label="Close" type="button">×</button>
              {!revealed ? (
                <>
                  <span className="wish-sparkle">✳</span>
                  <p className="wish-eyebrow">A LITTLE SOMETHING FOR YOU</p>
                  <h2 id="wish-title" className="wish-title">Before the magic, <em>a name.</em></h2>
                  <p className="wish-intro">Make this little corner of the universe feel like yours.</p>
                  <form
                    className="name-form"
                    onSubmit={(event) => {
                      event.preventDefault();
                      beginGreeting();
                    }}
                  >
                    <label className="sr-only" htmlFor="recipient-name">Your name</label>
                    <input
                      id="recipient-name"
                      type="text"
                      autoComplete="name"
                      maxLength={48}
                      placeholder="What should I call you?"
                      value={draft}
                      onChange={(event) => setDraft(event.target.value)}
                      autoFocus
                    />
                    <button className="open-button" type="submit">MAKE A WISH <ArrowUpRight size={15} /></button>
                  </form>
                  <button
                    className="skip-link"
                    type="button"
                    onClick={() => {
                      setShareOpen(false);
                      beginGreeting();
                    }}
                  >
                    Just let me in
                  </button>
                  <p className="privacy-note">Just between us. Your name stays on this device.</p>
                </>
              ) : (
                <div className="wish-message" ref={revealRef}>
                  <span className="wish-sparkle">✳</span>
                  <p className="wish-eyebrow wish-line">A WISH FOR YOUR 2027</p>
                  <h2 id="wish-title" className="wish-title wish-line">Happy New Year,<br /><em>{displayName}.</em></h2>
                  <div className="wish-divider wish-line"><span>✳</span></div>
                  <p className="wish-body wish-line">
                    May this year meet you gently,<br />
                    surprise you beautifully,<br />
                    and remind you, again and again,<br />
                    just how much good is still ahead.
                  </p>
                  <p className="wish-signature wish-line">Here&apos;s to all of it. <span>— {sender}</span></p>
                  <div className="wish-actions wish-line">
                    <button className="share-button" type="button" onClick={() => void createShareLink()}>
                      {copied ? <Check size={14} /> : <Copy size={14} />}
                      {copied ? "LINK COPIED" : "COPY YOUR LINK"}
                    </button>
                    <button className="whatsapp-button" type="button" onClick={shareOnWhatsApp}>
                      <MessageCircle size={15} />
                      SEND ON WHATSAPP
                    </button>
                    <button
                      className="close-wish"
                      type="button"
                      onClick={() => setShareOpen(false)}
                    >
                      KEEP THIS CLOSE
                    </button>
                  </div>
                  {copied && <span className="sr-only" role="status">Personalized greeting link copied.</span>}
                </div>
              )}
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </main>
  );
}

export default function Home() {
  return (
    <Suspense fallback={<main className="experience experience-loading" aria-label="Loading New Year greeting" />}>
      <GreetingExperience />
    </Suspense>
  );
}
