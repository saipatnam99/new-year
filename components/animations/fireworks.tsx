"use client";

import { useEffect, useRef } from "react";

type FireworksProps = {
  active: boolean;
  burstKey: number;
};

type Spark = {
  x: number;
  y: number;
  previousX: number;
  previousY: number;
  vx: number;
  vy: number;
  life: number;
  color: string;
};

export default function Fireworks({ active, burstKey }: FireworksProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const contextOption = canvas.getContext("2d");
    if (contextOption === null) return;
    const context: CanvasRenderingContext2D = contextOption;

    const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const compact = window.matchMedia("(max-width: 700px)").matches;
    const ratio = Math.min(window.devicePixelRatio || 1, compact ? 1.35 : 2);
    let width = window.innerWidth;
    let height = window.innerHeight;
    let frame = 0;
    let animationId = 0;
    let previousBurstFrame = -240;
    const stars = Array.from({ length: compact ? 70 : 150 }, () => ({
      x: Math.random(),
      y: Math.random(),
      radius: Math.random() * 1.15 + 0.2,
      phase: Math.random() * Math.PI * 2,
      speed: Math.random() * 0.018 + 0.004,
    }));
    const sparks: Spark[] = [];

    const resize = () => {
      width = window.innerWidth;
      height = window.innerHeight;
      canvas.width = width * ratio;
      canvas.height = height * ratio;
      context.setTransform(ratio, 0, 0, ratio, 0, 0);
      if (reducedMotion) draw();
    };

    const burst = () => {
      const x = width * (0.12 + Math.random() * 0.76);
      const y = height * (0.1 + Math.random() * 0.36);
      const hue = [43, 37, 267, 190, 344][Math.floor(Math.random() * 5)];
      const count = compact ? 34 : 58;
      for (let i = 0; i < count; i += 1) {
        const angle = (Math.PI * 2 * i) / count;
        const speed = 0.6 + Math.random() * (compact ? 1.7 : 2.5);
        sparks.push({
          x,
          y,
          previousX: x,
          previousY: y,
          vx: Math.cos(angle) * speed,
          vy: Math.sin(angle) * speed,
          life: 70 + Math.random() * 42,
          color: `hsla(${hue}, 96%, ${hue === 267 ? 77 : 69}%,`,
        });
      }
    };

    function draw() {
      frame += 1;
      context.clearRect(0, 0, width, height);
      for (const star of stars) {
        star.phase += reducedMotion ? 0 : star.speed;
        context.beginPath();
        context.arc(star.x * width, star.y * height, star.radius, 0, Math.PI * 2);
        context.fillStyle = `rgba(255, 237, 194, ${0.2 + (Math.sin(star.phase) + 1) * 0.22})`;
        context.fill();
      }

      if (active && !reducedMotion && frame - previousBurstFrame > 145 && Math.random() > 0.985) {
        burst();
        previousBurstFrame = frame;
      }

      for (let i = sparks.length - 1; i >= 0; i -= 1) {
        const spark = sparks[i];
        spark.previousX = spark.x;
        spark.previousY = spark.y;
        spark.x += spark.vx;
        spark.y += spark.vy;
        spark.vy += 0.012;
        spark.life -= 1;
        const alpha = Math.max(0, spark.life / 112);
        context.beginPath();
        context.moveTo(spark.previousX, spark.previousY);
        context.lineTo(spark.x, spark.y);
        context.strokeStyle = `${spark.color} ${alpha})`;
        context.lineWidth = 1.5;
        context.shadowBlur = 10;
        context.shadowColor = "#ffd700";
        context.stroke();
        context.beginPath();
        context.arc(spark.x, spark.y, 1.3, 0, Math.PI * 2);
        context.fillStyle = `${spark.color} ${alpha})`;
        context.fill();
        context.shadowBlur = 0;
        if (spark.life <= 0) sparks.splice(i, 1);
      }

      if (!reducedMotion) animationId = window.requestAnimationFrame(draw);
    }

    resize();
    window.addEventListener("resize", resize);
    if (active && !reducedMotion) burst();
    if (reducedMotion) draw();
    else animationId = window.requestAnimationFrame(draw);

    return () => {
      window.cancelAnimationFrame(animationId);
      window.removeEventListener("resize", resize);
    };
  }, [active, burstKey]);

  return <canvas ref={canvasRef} className="sky-canvas" aria-hidden="true" />;
}
