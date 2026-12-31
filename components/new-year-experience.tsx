"use client";

import confetti from "canvas-confetti";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import {
  ArrowLeft,
  ArrowRight,
  Check,
  Copy,
  Gift,
  Gem,
  Heart,
  HeartPulse,
  Maximize,
  MoonStar,
  Music2,
  Pause,
  Palette,
  Sparkles,
  Trophy,
  Volume2,
  VolumeX,
} from "lucide-react";
import Link from "next/link";
import { useCallback, useEffect, useRef, useState } from "react";
import { gsap } from "gsap";
import Fireworks from "@/components/animations/fireworks";
import {
  createCelebrationTrack,
  musicStyles,
  type MusicStyle,
} from "@/lib/music";
import {
  getPersonalization,
  getRelationshipGreeting,
  type GreetingDetails,
  type ThemeName,
} from "@/lib/personalization";

const storyLines = [
  "2026 gave us memories.",
  "Some moments made us smile.",
  "Some challenges made us stronger.",
  "Some people made our journey beautiful.",
  "And now, it’s time for a fresh beginning.",
];

const wishes = [
  { title: "Happiness", text: "May your smile never fade.", icon: Heart },
  { title: "Success", text: "May every effort take you closer to your dreams.", icon: Trophy },
  { title: "Health", text: "May you and your loved ones stay healthy and strong.", icon: HeartPulse },
  { title: "Prosperity", text: "May new opportunities and abundance find their way into your life.", icon: Gem },
  { title: "Peace", text: "May your heart always find peace, love, and positivity.", icon: MoonStar },
];

const themeOptions: { value: ThemeName; label: string; color: string }[] = [
  { value: "royal-gold", label: "Royal Gold", color: "#ffd700" },
  { value: "midnight-blue", label: "Midnight Blue", color: "#bddcff" },
  { value: "purple-galaxy", label: "Purple Galaxy", color: "#dfbaff" },
];

const musicLabels: Record<MusicStyle, string> = {
  "flute-piano": "Flute & Piano",
  "gentle-piano": "Gentle Piano",
  "starlight-bells": "Starlight Bells",
};

type CountdownParts = { days: number; hours: number; minutes: number; seconds: number };
type NewYearExperienceProps = {
  initialDetails: GreetingDetails;
  initialSkipAnimations: boolean;
};

function formatCountdown(milliseconds: number): CountdownParts {
  const seconds = Math.max(0, Math.floor(milliseconds / 1000));
  return {
    days: Math.floor(seconds / 86_400),
    hours: Math.floor((seconds % 86_400) / 3600),
    minutes: Math.floor((seconds % 3600) / 60),
    seconds: seconds % 60,
  };
}

function countdownText(parts: CountdownParts) {
  return `${parts.days}d ${String(parts.hours).padStart(2, "0")}h ${String(parts.minutes).padStart(2, "0")}m ${String(parts.seconds).padStart(2, "0")}s`;
}

function ThemePicker({
  value,
  onChange,
}: {
  value: ThemeName;
  onChange: (theme: ThemeName) => void;
}) {
  const [open, setOpen] = useState(false);
  const current = themeOptions.find((theme) => theme.value === value) ?? themeOptions[0];

  return (
    <div className="picker-wrap">
      <button
        className="icon-control picker-trigger"
        type="button"
        aria-label={`Change theme, current theme: ${current.label}`}
        aria-expanded={open}
        aria-haspopup="true"
        onClick={() => setOpen((isOpen) => !isOpen)}
      >
        <Palette size={16} />
        <span>THEME</span>
      </button>
      {open && (
        <div className="picker-menu" role="group" aria-label="Choose a visual theme">
          {themeOptions.map((theme) => (
            <button
              className="picker-option"
              key={theme.value}
              type="button"
              aria-pressed={value === theme.value}
              onClick={() => {
                onChange(theme.value);
                setOpen(false);
              }}
            >
              <span className="theme-swatch" style={{ background: theme.color }} />
              {theme.label}
            </button>
          ))}
        </div>
      )}
    </div>
  );
}

function MusicStylePicker({
  value,
  onChange,
}: {
  value: MusicStyle;
  onChange: (style: MusicStyle) => void;
}) {
  const [open, setOpen] = useState(false);

  return (
    <div className="picker-wrap">
      <button
        className="icon-control picker-trigger music-style-trigger"
        type="button"
        aria-label={`Change music, current track: ${musicLabels[value]}`}
        aria-expanded={open}
        aria-haspopup="true"
        onClick={() => setOpen((isOpen) => !isOpen)}
      >
        <Music2 size={16} />
        <span>{musicLabels[value]}</span>
      </button>
      {open && (
        <div className="picker-menu" role="group" aria-label="Choose background music">
          {musicStyles.map((style) => (
            <button
              className="picker-option"
              key={style}
              type="button"
              aria-pressed={value === style}
              onClick={() => {
                onChange(style);
                setOpen(false);
              }}
            >
              {musicLabels[style]}
            </button>
          ))}
        </div>
      )}
    </div>
  );
}

function fireConfetti(intense = false) {
  if (typeof window !== "undefined" && window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
  void confetti({
    particleCount: intense ? 190 : 54,
    spread: intense ? 100 : 65,
    startVelocity: intense ? 45 : 30,
    origin: { y: 0.68 },
    colors: ["#ffd700", "#f7e7ce", "#ffffff", "#b58eff", "#78e7e1"],
    ticks: 230,
    zIndex: 20,
  });
}

function CelebrationCountdown() {
  const [remaining, setRemaining] = useState(() =>
    Math.max(0, Date.UTC(2026, 11, 31, 18, 30) - Date.now()),
  );

  useEffect(() => {
    const update = () =>
      setRemaining(Math.max(0, Date.UTC(2026, 11, 31, 18, 30) - Date.now()));
    update();
    const timer = window.setInterval(update, 1000);
    return () => window.clearInterval(timer);
  }, []);

  if (remaining === 0) {
    return <span className="live-countdown live-countdown-arrived">2027 IS HERE — MAKE IT YOUR YEAR</span>;
  }
  return (
    <span className="live-countdown">
      <span className="countdown-caption">UNTIL 2027 (IST)</span>
      {countdownText(formatCountdown(remaining))}
    </span>
  );
}

function MusicControl({
  enabled,
  playing,
  volume,
  onToggle,
  onVolume,
}: {
  enabled: boolean;
  playing: boolean;
  volume: number;
  onToggle: () => void;
  onVolume: (volume: number) => void;
}) {
  return (
    <div className="music-control">
      <button className="icon-control" onClick={onToggle} type="button" aria-label={playing ? "Pause music" : "Play music"}>
        {playing ? <Pause size={16} /> : enabled ? <Music2 size={16} /> : <VolumeX size={16} />}
        <span>{playing ? "MUSIC ON" : "SOUND OFF"}</span>
      </button>
      <label className="volume-control">
        <Volume2 size={13} aria-hidden="true" />
        <span className="sr-only">Music volume</span>
        <input
          aria-label="Music volume"
          type="range"
          min="0"
          max="1"
          step="0.05"
          value={volume}
          onChange={(event) => onVolume(Number(event.target.value))}
        />
      </label>
    </div>
  );
}

function makeGreetingCard(details: GreetingDetails, greeting: string) {
  const canvas = document.createElement("canvas");
  canvas.width = 1080;
  canvas.height = 1350;
  const context = canvas.getContext("2d");
  if (!context) throw new Error("This browser could not create the greeting card image.");

  const palettes: Record<ThemeName, [string, string, string]> = {
    "royal-gold": ["#050505", "#111b3b", "#ffd700"],
    "midnight-blue": ["#030b1c", "#102c54", "#b9d9ff"],
    "purple-galaxy": ["#100821", "#341363", "#e0b7ff"],
  };
  const [start, end, accent] = palettes[details.theme];
  const background = context.createLinearGradient(0, 0, 1080, 1350);
  background.addColorStop(0, start);
  background.addColorStop(1, end);
  context.fillStyle = background;
  context.fillRect(0, 0, 1080, 1350);

  const glow = context.createRadialGradient(540, 320, 20, 540, 320, 740);
  glow.addColorStop(0, `${accent}28`);
  glow.addColorStop(1, `${accent}00`);
  context.fillStyle = glow;
  context.fillRect(0, 0, 1080, 1000);
  context.strokeStyle = `${accent}b8`;
  context.lineWidth = 2;
  context.strokeRect(42, 42, 996, 1266);
  context.strokeStyle = `${accent}50`;
  context.lineWidth = 1;
  context.strokeRect(58, 58, 964, 1234);

  for (let i = 0; i < 100; i += 1) {
    const x = (i * 193 + 61) % 1080;
    const y = (i * 317 + 43) % 1350;
    context.beginPath();
    context.arc(x, y, (i % 3) + 1, 0, Math.PI * 2);
    context.fillStyle = `${accent}${i % 4 === 0 ? "ee" : "77"}`;
    context.fill();
  }

  context.textAlign = "center";
  context.shadowColor = accent;
  context.shadowBlur = 34;
  context.fillStyle = "#fff4dc";
  context.font = "italic 50px Georgia, serif";
  context.fillText("A MAGICAL BEGINNING", 540, 236);
  context.fillStyle = `${accent}ee`;
  context.font = "italic 34px Georgia, serif";
  context.fillText("DEAR", 540, 352);
  context.fillStyle = accent;
  context.font = "bold 176px Georgia, serif";
  context.fillText("2027", 540, 475);
  context.shadowBlur = 0;
  context.fillStyle = "#fff8ed";
  context.font = "42px Georgia, serif";
  context.fillText("Happy New Year", 540, 596);
  const message = details.customMessage || greeting;
  context.fillStyle = "#f5ebd9";
  context.font = "27px Arial, sans-serif";
  const words = message.split(/\s+/);
  const lines: string[] = [];
  let line = "";
  for (const word of words) {
    const next = line ? `${line} ${word}` : word;
    if (context.measureText(next).width > 810 && line) {
      lines.push(line);
      line = word;
    } else line = next;
  }
  if (line) lines.push(line);
  lines.slice(0, 5).forEach((value, index) => context.fillText(value, 540, 787 + index * 47));
  context.fillStyle = `${accent}cc`;
  context.font = "italic 30px Georgia, serif";
  context.fillText("With love,", 540, 1110);
  context.font = "26px Georgia, serif";
  context.fillText("Sai Patnam", 540, 1155);
  context.fillStyle = `${accent}99`;
  context.font = "18px Arial, sans-serif";
  context.fillText("365 NEW DAYS · 365 NEW OPPORTUNITIES · ONE NEW BEGINNING", 540, 1210);
  return canvas;
}

export default function NewYearExperience({
  initialDetails,
  initialSkipAnimations,
}: NewYearExperienceProps) {
  const [scene, setScene] = useState(0);
  const [details] = useState(initialDetails);
  const [theme, setTheme] = useState(initialDetails.theme);
  const [storyIndex, setStoryIndex] = useState(0);
  const [countdown, setCountdown] = useState(5);
  const [burstKey, setBurstKey] = useState(0);
  const [wish, setWish] = useState("");
  const [wishSent, setWishSent] = useState(false);
  const [selectedWish, setSelectedWish] = useState<number | null>(null);
  const [skipAnimations, setSkipAnimations] = useState(initialSkipAnimations);
  const [musicEnabled, setMusicEnabled] = useState(false);
  const [musicPlaying, setMusicPlaying] = useState(false);
  const [musicStyle, setMusicStyle] = useState<MusicStyle>("flute-piano");
  const [musicVolume, setMusicVolume] = useState(0.32);
  const [fullScreen, setFullScreen] = useState(false);
  const [shareStatus, setShareStatus] = useState("");
  const [downloadError, setDownloadError] = useState("");
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const audioUrlRef = useRef("");
  const audioStyleRef = useRef<MusicStyle | null>(null);
  const stageRef = useRef<HTMLDivElement>(null);
  const reduceMotion = useReducedMotion();
  const recipientSalutation = "DEAR";
  const greeting = details.customMessage || getRelationshipGreeting(details.relationship);

  useEffect(() => {
    try {
      window.localStorage.removeItem("new-year-recipient");
      window.localStorage.removeItem("new-year-revealed");
      const savedPreference = window.localStorage.getItem("new-year-music");
      setMusicEnabled(initialDetails.music || savedPreference === "on");
      const savedStyle = musicStyles.find(
        (style) => style === window.localStorage.getItem("new-year-track"),
      );
      if (savedStyle) setMusicStyle(savedStyle);
      const savedVolume = window.localStorage.getItem("new-year-volume");
      if (savedVolume) setMusicVolume(Math.min(1, Math.max(0, Number(savedVolume))));
    } catch (error) {
      console.warn("Could not restore music preferences.", error);
    }
  }, [initialDetails.music]);

  const startMusic = useCallback(() => {
    if (!audioRef.current || audioStyleRef.current !== musicStyle) {
      audioRef.current?.pause();
      if (audioUrlRef.current) URL.revokeObjectURL(audioUrlRef.current);
      audioUrlRef.current = createCelebrationTrack(musicStyle);
      audioStyleRef.current = musicStyle;
      audioRef.current = new Audio(audioUrlRef.current);
      audioRef.current.loop = true;
    }
    audioRef.current.volume = 0;
    void audioRef.current.play()
      .then(() => {
        setMusicPlaying(true);
        setMusicEnabled(true);
      })
      .catch((error: unknown) => {
        console.warn("Background music could not start in this browser.", error);
        setShareStatus("Music could not start. Your greeting still works beautifully without it.");
      });
  }, [musicStyle]);

  const toggleMusic = () => {
    if (musicPlaying && audioRef.current) {
      audioRef.current.pause();
      setMusicPlaying(false);
      setMusicEnabled(false);
      try {
        window.localStorage.setItem("new-year-music", "off");
      } catch (error) {
        console.warn("Could not save the music preference.", error);
      }
    } else {
      startMusic();
      try {
        window.localStorage.setItem("new-year-music", "on");
      } catch (error) {
        console.warn("Could not save the music preference.", error);
      }
    }
  };

  const changeVolume = (value: number) => {
    setMusicVolume(value);
    if (audioRef.current) audioRef.current.volume = value;
    try {
      window.localStorage.setItem("new-year-volume", String(value));
    } catch (error) {
      console.warn("Could not save the music volume.", error);
    }
  };

  const changeMusicStyle = (style: MusicStyle) => {
    setMusicStyle(style);
    try {
      window.localStorage.setItem("new-year-track", style);
    } catch (error) {
      console.warn("Could not save the music selection.", error);
    }

    const currentAudio = audioRef.current;
    if (!currentAudio || audioStyleRef.current === style) return;
    const shouldResume = musicPlaying && scene !== 8 && !currentAudio.paused;
    currentAudio.pause();
    if (audioUrlRef.current) URL.revokeObjectURL(audioUrlRef.current);
    audioUrlRef.current = createCelebrationTrack(style);
    audioStyleRef.current = style;
    const nextAudio = new Audio(audioUrlRef.current);
    nextAudio.loop = true;
    nextAudio.volume = shouldResume ? musicVolume : 0;
    audioRef.current = nextAudio;

    if (shouldResume) {
      void nextAudio.play().catch((error: unknown) => {
        console.warn("The selected background music could not start.", error);
        setShareStatus("Music could not start. Your greeting still works beautifully without it.");
        setMusicPlaying(false);
      });
    } else if (musicPlaying) {
      setMusicPlaying(false);
    }
  };

  useEffect(() => {
    if (!audioRef.current || !musicPlaying) return;
    const audio = audioRef.current;
    const startingVolume = audio.volume;
    const targetVolume = scene === 8 ? 0 : musicVolume;
    const duration = scene === 8 ? 1400 : 520;
    const startedAt = performance.now();
    const timer = window.setInterval(() => {
      const progress = Math.min(1, (performance.now() - startedAt) / duration);
      audio.volume = startingVolume + (targetVolume - startingVolume) * progress;
      if (progress >= 1) {
        window.clearInterval(timer);
        if (targetVolume === 0 && scene === 8) {
          audio.pause();
          setMusicPlaying(false);
        }
      }
    }, 40);
    return () => window.clearInterval(timer);
  }, [scene, musicPlaying, musicVolume]);

  useEffect(
    () => () => {
      audioRef.current?.pause();
      if (audioUrlRef.current) URL.revokeObjectURL(audioUrlRef.current);
    },
    [],
  );

  useEffect(() => {
    const updateFullScreen = () => setFullScreen(Boolean(document.fullscreenElement));
    document.addEventListener("fullscreenchange", updateFullScreen);
    return () => document.removeEventListener("fullscreenchange", updateFullScreen);
  }, []);

  useEffect(() => {
    const stage = stageRef.current;
    if (!stage || skipAnimations || reduceMotion) return;
    const context = gsap.context(() => {
      gsap.fromTo(
        ".scene-eyebrow",
        { y: 12, autoAlpha: 0 },
        { y: 0, autoAlpha: 1, duration: 0.75, ease: "power3.out" },
      );
      if (scene === 0) {
        gsap.fromTo(
          ".opening-subtitle",
          { y: 10, autoAlpha: 0 },
          { y: 0, autoAlpha: 1, duration: 0.8, delay: 2.1, ease: "power3.out" },
        );
      }
    }, stage);
    return () => context.revert();
  }, [scene, skipAnimations, reduceMotion]);

  useEffect(() => {
    if (scene !== 2) return;
    if (storyIndex < storyLines.length - 1) {
      const timer = window.setTimeout(() => setStoryIndex((index) => index + 1), 1900);
      return () => window.clearTimeout(timer);
    }
    const timer = window.setTimeout(() => {
      setCountdown(5);
      setScene(3);
    }, 2300);
    return () => window.clearTimeout(timer);
  }, [scene, storyIndex]);

  useEffect(() => {
    if (scene !== 3) return;
    if (skipAnimations || reduceMotion) {
      setScene(4);
      return;
    }
    const timer = window.setInterval(() => {
      setCountdown((value) => {
        if (value <= 1) {
          window.clearInterval(timer);
          setScene(4);
          return 0;
        }
        return value - 1;
      });
    }, 1000);
    return () => window.clearInterval(timer);
  }, [scene, skipAnimations, reduceMotion]);

  useEffect(() => {
    if (scene === 4) {
      setBurstKey((value) => value + 1);
      fireConfetti(true);
    }
  }, [scene]);

  const advance = (nextScene: number) => {
    if (scene === 0 && musicEnabled && !musicPlaying) startMusic();
    if (nextScene === 2) setStoryIndex(0);
    if (nextScene === 3) setCountdown(5);
    setScene(nextScene);
  };

  const celebrateAgain = () => {
    setBurstKey((value) => value + 1);
    fireConfetti(true);
  };

  const submitWish = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!wish.trim()) return;
    setWishSent(true);
    setBurstKey((value) => value + 1);
    fireConfetti(false);
  };

  const copyText = async (value: string, success: string) => {
    try {
      await navigator.clipboard.writeText(value);
      setShareStatus(success);
    } catch (error) {
      console.error("Clipboard access failed.", error);
      setShareStatus("Copy is unavailable here. Try the system share control instead.");
    }
  };

  const greetingUrl = () => {
    const url = new URL(window.location.href);
    url.searchParams.delete("skip");
    url.searchParams.delete("to");
    url.searchParams.set("theme", theme);
    return url.toString();
  };

  const shareMessage = () => {
    return `A New Year surprise awaits you! 🎉 Open this link and welcome 2027 with happiness and positivity. Happy New Year! With love, Sai Patnam ${greetingUrl()}`;
  };

  const shareNative = async () => {
    if (navigator.share) {
      try {
        await navigator.share({
          title: "Happy New Year 2027",
          text: shareMessage(),
          url: greetingUrl(),
        });
      } catch (error) {
        if (error instanceof DOMException && error.name === "AbortError") return;
        console.error("Native sharing failed.", error);
        setShareStatus("Sharing is unavailable here. Copy the greeting link instead.");
      }
    } else {
      setShareStatus("Sharing is unavailable here. Copy the greeting link instead.");
    }
  };

  const downloadCard = () => {
    setDownloadError("");
    try {
      const canvas = makeGreetingCard({ ...details, theme }, greeting);
      canvas.toBlob((blob) => {
        if (!blob) {
          setDownloadError("The greeting card could not be rendered. Please try again.");
          return;
        }
        const url = URL.createObjectURL(blob);
        const link = document.createElement("a");
        link.href = url;
        link.download = "happy-new-year-2027.png";
        link.click();
        window.setTimeout(() => URL.revokeObjectURL(url), 1000);
      }, "image/png");
    } catch (error) {
      console.error("Greeting card download failed.", error);
      setDownloadError("The greeting card could not be downloaded in this browser.");
    }
  };

  const toggleFullScreen = async () => {
    try {
      if (!document.fullscreenElement) {
        await document.documentElement.requestFullscreen();
        setFullScreen(true);
      } else {
        await document.exitFullscreen();
        setFullScreen(false);
      }
    } catch (error) {
      console.warn("Fullscreen is not available.", error);
    }
  };

  const motionEnabled = !skipAnimations && !reduceMotion;
  const sceneTransition = motionEnabled
    ? { duration: 0.65, ease: [0.22, 1, 0.36, 1] as const }
    : { duration: 0 };

  return (
    <main className={`story-experience theme-${theme}`}>
      <div className="story-light story-light-one" aria-hidden="true" />
      <div className="story-light story-light-two" aria-hidden="true" />
      <div className="story-aurora" aria-hidden="true" />
      <div className="golden-dust" aria-hidden="true" />
      <Fireworks active={scene === 4} burstKey={burstKey} />

      <header className="story-topbar">
        <Link className="story-brand" href="/" aria-label="A Magical Beginning, home">
        <span className="brand-mark">✳</span>
          <span>A MAGICAL BEGINNING</span>
        </Link>
        <div className="story-tools">
          <ThemePicker value={theme} onChange={setTheme} />
          <MusicStylePicker value={musicStyle} onChange={changeMusicStyle} />
          <MusicControl
            enabled={musicEnabled}
            playing={musicPlaying}
            volume={musicVolume}
            onToggle={toggleMusic}
            onVolume={changeVolume}
          />
          <button className="icon-control fullscreen-control" onClick={() => void toggleFullScreen()} type="button" aria-label={fullScreen ? "Exit full screen" : "Enter full screen"}>
            <Maximize size={16} />
          </button>
          {/* <button
            className="skip-control"
            onClick={() => {
              setSkipAnimations(true);
              if (scene < 4) setScene(4);
            }}
            type="button"
          >
            SKIP CINEMATIC
          </button> */}
        </div>
      </header>

      <div
        className="scene-progress"
        role="progressbar"
        aria-label="Greeting experience progress"
        aria-valuemin={1}
        aria-valuemax={9}
        aria-valuenow={scene + 1}
      >
        {Array.from({ length: 9 }, (_, index) => (
          <span key={index} className={index <= scene ? "progress-dot is-active" : "progress-dot"} />
        ))}
      </div>

      <div className="story-stage" ref={stageRef}>
        <AnimatePresence mode="wait">
          <motion.section
            key={scene}
            className={`story-scene scene-${scene}`}
            initial={motionEnabled ? { opacity: 0, y: 18, scale: 0.985 } : false}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={motionEnabled ? { opacity: 0, y: -12, scale: 1.01 } : { opacity: 0 }}
            transition={sceneTransition}
            aria-live="polite"
          >
            {scene === 0 && (
              <div className="opening-scene">
                <motion.div
                  className="opening-seal"
                  animate={motionEnabled ? { rotate: [0, -5, 5, 0], y: [0, -7, 0] } : {}}
                  transition={{ duration: 5, repeat: Infinity, ease: "easeInOut" }}
                >
                  <div className="seal-sparkle"><Gift size={17} strokeWidth={1.4} /></div>
                  <div className="seal-dear">{recipientSalutation}</div>
                  <div className="seal-year">2027</div>
                  <div className="seal-caption">A NEW BEGINNING</div>
                </motion.div>
                <p className="scene-eyebrow"><span className="eyebrow-dot" /> A LITTLE MIDNIGHT MAGIC</p>
                <h1 className="opening-title">
                  <span>Before we begin</span>
                  <span>a <em>beautiful</em> new chapter...</span>
                </h1>
                <p className="opening-subtitle">Someone has something special to tell you.</p>
                <motion.button className="gold-button" onClick={() => advance(1)} type="button" whileHover={motionEnabled ? { scale: 1.04 } : undefined} whileTap={motionEnabled ? { scale: 0.97 } : undefined}>
                  DISCOVER YOUR SURPRISE <Sparkles size={16} />
                </motion.button>
                <p className="scene-signature">A little New Year note, just for you</p>
              </div>
            )}

            {scene === 1 && (
              <div className="welcome-scene">
                <p className="scene-eyebrow"><span className="eyebrow-dot" /> YOU&apos;RE RIGHT ON TIME</p>
                <h1 className="scene-title">
                  <em>DEAR</em>
                </h1>
                <p className="scene-copy">This little surprise was created especially for you.</p>
                <p className="scene-question">Are you ready to welcome a beautiful new beginning?</p>
                <div className="button-row">
                  <button className="gold-button" onClick={() => advance(2)} type="button">ABSOLUTELY! <Sparkles size={16} /></button>
                  <button className="glass-button" onClick={() => advance(2)} type="button">MAKE IT MAGICAL! <span aria-hidden="true">✦</span></button>
                </div>
              </div>
            )}

            {scene === 2 && (
              <div className="goodbye-scene">
                <p className="scene-eyebrow">A MOMENT TO LOOK BACK</p>
                <div className="dissolving-year" aria-label="2026">2026</div>
                <AnimatePresence mode="wait">
                  <motion.p
                    className="story-line"
                    key={storyIndex}
                    initial={motionEnabled ? { opacity: 0, y: 15 } : false}
                    animate={{ opacity: 1, y: 0 }}
                    exit={motionEnabled ? { opacity: 0, y: -14 } : { opacity: 0 }}
                    transition={{ duration: 0.55 }}
                  >
                    {storyLines[storyIndex]}
                  </motion.p>
                </AnimatePresence>
                <p className="scene-footnote">AND NOW, THE NEXT CHAPTER IS YOURS</p>
                {skipAnimations && (
                  <button className="text-button" onClick={() => advance(3)} type="button">CONTINUE <ArrowRight size={14} /></button>
                )}
              </div>
            )}

            {scene === 3 && (
              <div className="countdown-scene" aria-live="assertive">
                <p className="scene-eyebrow">THE MOMENT WE&apos;VE BEEN WAITING FOR</p>
                <motion.div
                  key={countdown}
                  className="countdown-number"
                  initial={motionEnabled ? { opacity: 0, scale: 1.5, filter: "blur(12px)" } : false}
                  animate={{ opacity: 1, scale: 1, filter: "blur(0px)" }}
                  transition={{ duration: motionEnabled ? 0.7 : 0 }}
                >
                  {countdown}
                </motion.div>
                <p className="countdown-caption">A BRAND NEW YEAR IS JUST A HEARTBEAT AWAY</p>
              </div>
            )}

            {scene === 4 && (
              <div className="celebration-scene">
                <motion.div
                  className="celebration-rays"
                  animate={motionEnabled ? { rotate: 360 } : {}}
                  transition={{ duration: 80, repeat: Infinity, ease: "linear" }}
                  aria-hidden="true"
                />
                <p className="scene-eyebrow celebration-eyebrow">✦ &nbsp; A BRAND NEW BEGINNING &nbsp; ✦</p>
                <div className="sky-lanterns" aria-hidden="true"><i /><i /><i /></div>
                <p className="celebration-title">HAPPY NEW YEAR</p>
                <p className="celebration-dear"><em>{recipientSalutation}</em></p>
                <motion.h1 className="celebration-year" initial={{ scale: 0.86, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} transition={{ duration: motionEnabled ? 1.2 : 0 }}>
                  2027
                </motion.h1>
                <CelebrationCountdown />
                <div className="button-row celebration-actions">
                  <button className="gold-button" onClick={celebrateAgain} type="button">CELEBRATE AGAIN <Sparkles size={16} /></button>
                  <button className="glass-button" onClick={() => advance(5)} type="button">YOUR NEW YEAR WISH <ArrowRight size={15} /></button>
                </div>
              </div>
            )}

            {scene === 5 && (
              <div className="greeting-scene">
                <p className="scene-eyebrow">A NOTE, WRITTEN JUST FOR THIS MOMENT</p>
                <div className="letter-card">
                  <span className="letter-corner letter-corner-top" aria-hidden="true">✳</span>
                  <p className="letter-dear"><em>{recipientSalutation}</em></p>
                  <div className="letter-paragraphs">
                    {[
                      "As we step into 2027, may your life be filled with endless happiness, good health, beautiful memories, exciting opportunities, and remarkable success.",
                      "May every challenge turn into strength, every dream turn into reality, and every day bring you a new reason to smile.",
                      "Leave behind the worries of yesterday and welcome tomorrow with courage, hope, and confidence.",
                      "May this year bring you everything your heart wishes for and much more.",
                      greeting,
                    ].map((paragraph, index) => (
                      <motion.p
                        key={`${index}-${paragraph}`}
                        initial={motionEnabled ? { opacity: 0, y: 10 } : false}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ delay: motionEnabled ? index * 0.22 : 0, duration: 0.65 }}
                      >
                        {paragraph}
                      </motion.p>
                    ))}
                  </div>
                  <p className="letter-happy">Happy New Year 2027!</p>
                  <p className="letter-signature">With love,<br /><span>Sai Patnam</span></p>
                  <span className="letter-corner letter-corner-bottom" aria-hidden="true">✳</span>
                </div>
                <button className="text-button" onClick={() => advance(6)} type="button">FIVE WISHES FOR YOUR YEAR <ArrowRight size={14} /></button>
              </div>
            )}

            {scene === 6 && (
              <div className="wishes-scene">
                <p className="scene-eyebrow">FIVE LITTLE WISHES, FROM MY HEART TO YOURS</p>
                <h2 className="scene-title">May 2027 bring <em>more.</em></h2>
                <div className="wish-grid">
                  {wishes.map(({ title, text, icon: Icon }, index) => (
                    <motion.button
                      className={`wish-tile${selectedWish === index ? " wish-tile-selected" : ""}`}
                      key={title}
                      type="button"
                      onClick={() => {
                        setSelectedWish(index);
                        fireConfetti(false);
                      }}
                      whileHover={motionEnabled ? { y: -5, scale: 1.015 } : undefined}
                      whileTap={motionEnabled ? { scale: 0.98 } : undefined}
                    >
                      <span className="wish-icon"><Icon size={20} strokeWidth={1.5} /></span>
                      <span className="wish-tile-title">{title}</span>
                      <span className="wish-tile-copy">{text}</span>
                    </motion.button>
                  ))}
                </div>
                <button className="text-button" onClick={() => advance(7)} type="button">MAKE A WISH <ArrowRight size={14} /></button>
              </div>
            )}

            {scene === 7 && (
              <div className="make-wish-scene">
                <p className="scene-eyebrow"><span className="eyebrow-dot" /> JUST BETWEEN YOU AND THE STARS</p>
                {!wishSent ? (
                  <>
                    <h2 className="scene-title">Make your first <em>wish.</em></h2>
                    <p className="scene-copy">Keep it here, close to your heart. Your wish never leaves this device.</p>
                    <form className="wish-form" onSubmit={submitWish}>
                      <label className="sr-only" htmlFor="new-year-wish">Your private New Year wish</label>
                      <textarea id="new-year-wish" value={wish} maxLength={280} onChange={(event) => setWish(event.target.value)} placeholder="If your heart could ask for one thing…" required rows={3} />
                      <span className="wish-counter">{wish.length}/280</span>
                      <button className="gold-button" type="submit">SEND MY WISH TO THE STARS <Sparkles size={16} /></button>
                    </form>
                  </>
                ) : (
                  <motion.div className="wish-confirmation" initial={motionEnabled ? { opacity: 0, y: 16 } : false} animate={{ opacity: 1, y: 0 }}>
                    <span className="shooting-star" aria-hidden="true">✦</span>
                    <p className="scene-title">Your wish is <em>on its way.</em></p>
                    <p className="scene-copy">May your wish find its way into reality. Believe in yourself and make 2027 extraordinary!</p>
                  </motion.div>
                )}
                <button className="text-button" onClick={() => advance(8)} type="button">ONE LAST LITTLE NOTE <ArrowRight size={14} /></button>
              </div>
            )}

            {scene === 8 && (
              <div className="final-scene">
                <p className="scene-eyebrow">A YEAR MADE OF POSSIBILITY</p>
                <div className="final-mantra">
                  <span>365 NEW DAYS</span>
                  <span>365 NEW OPPORTUNITIES</span>
                  <span>ONE BEAUTIFUL NEW BEGINNING</span>
                </div>
                <h2 className="final-title">Make 2027<br /><em>your best year yet.</em></h2>
                <p className="final-happy">Happy New Year!</p>
                <p className="final-signature">With love,<br /><strong>Sai Patnam</strong></p>
                <CelebrationCountdown />
                <div className="final-actions">
                  <button className="gold-button" onClick={() => {
                    setWish("");
                    setWishSent(false);
                    setSelectedWish(null);
                    setScene(0);
                    if (musicEnabled) startMusic();
                  }} type="button"><ArrowLeft size={15} /> REPLAY THE EXPERIENCE</button>
                  <button className="glass-button" onClick={downloadCard} type="button"><Copy size={15} /> DOWNLOAD GREETING CARD</button>
                  <button className="glass-button" onClick={() => void copyText(greetingUrl(), "Greeting link copied.")} type="button"><Copy size={15} /> COPY GREETING LINK</button>
                  <button className="glass-button" onClick={() => void shareNative()} type="button"><ArrowRight size={15} /> SHARE GREETING</button>
                  <button className="text-button" onClick={() => void copyText(shareMessage(), "Greeting message copied.")} type="button">COPY GREETING MESSAGE <Copy size={14} /></button>
                </div>
                {shareStatus && <p className="share-status" role="status">{shareStatus}</p>}
                {downloadError && <p className="error-status" role="alert">{downloadError}</p>}
                <p className="story-footer">MADE WITH <Heart size={11} fill="currentColor" /> &nbsp;|&nbsp; WELCOME 2027</p>
              </div>
            )}
          </motion.section>
        </AnimatePresence>
      </div>

      <footer className="story-footerline">
        <span>01 &nbsp; / &nbsp; 01 &nbsp; / &nbsp; 2027</span>
        <span className="footer-star">✳</span>
        <span>HAPPY NEW YEAR 2027</span>
      </footer>
    </main>
  );
}
