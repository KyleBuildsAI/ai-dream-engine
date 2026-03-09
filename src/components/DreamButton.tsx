"use client";

import { useEffect, useRef } from "react";

interface DreamButtonProps {
  onClick: () => void;
  disabled: boolean;
}

function blobNoise(angle: number, t: number): number {
  return (
    Math.sin(angle * 2 + t * 0.7) * 0.45 +
    Math.sin(angle * 3 - t * 0.5 + 1.3) * 0.3 +
    Math.sin(angle * 1 + t * 1.1 + 0.7) * 0.25
  );
}

export default function DreamButton({ onClick, disabled }: DreamButtonProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const frameRef = useRef<number>(0);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const size = 300;
    canvas.width = size * dpr;
    canvas.height = size * dpr;
    canvas.style.width = `${size}px`;
    canvas.style.height = `${size}px`;

    const cx = (size * dpr) / 2;
    const cy = (size * dpr) / 2;
    const buttonRadius = 80 * dpr;
    const blobPoints = 120;

    // Orbiting wave arcs — each is a thick wavy ribbon circling the button
    const arcs = [
      { speed: 0.15, radius: buttonRadius + 22 * dpr, width: 8 * dpr, span: 1.2, waveAmp: 6 * dpr, waveFreq: 5, offset: 0 },
      { speed: -0.12, radius: buttonRadius + 30 * dpr, width: 6 * dpr, span: 1.0, waveAmp: 5 * dpr, waveFreq: 4, offset: 2.1 },
      { speed: 0.09, radius: buttonRadius + 38 * dpr, width: 5 * dpr, span: 0.8, waveAmp: 4 * dpr, waveFreq: 6, offset: 4.2 },
      { speed: -0.07, radius: buttonRadius + 26 * dpr, width: 7 * dpr, span: 1.4, waveAmp: 7 * dpr, waveFreq: 3, offset: 1.0 },
    ];

    const animate = (time: number) => {
      const t = time * 0.001;
      ctx.clearRect(0, 0, size * dpr, size * dpr);

      // Slow pulsing glow halo
      const pulse = 0.35 + Math.sin(t * 0.4) * 0.1;
      const glowR = buttonRadius + 45 * dpr;
      const gradient = ctx.createRadialGradient(cx, cy, buttonRadius, cx, cy, glowR);
      gradient.addColorStop(0, `rgba(124, 58, 237, ${pulse})`);
      gradient.addColorStop(1, "rgba(124, 58, 237, 0)");
      ctx.fillStyle = gradient;
      ctx.beginPath();
      ctx.arc(cx, cy, glowR, 0, Math.PI * 2);
      ctx.fill();

      // Orbiting wave arcs
      for (const arc of arcs) {
        const arcAngle = arc.offset + t * arc.speed;
        const steps = 60;

        // Build outer edge
        const outerPoints: { x: number; y: number }[] = [];
        const innerPoints: { x: number; y: number }[] = [];

        for (let i = 0; i <= steps; i++) {
          const frac = i / steps;
          const a = arcAngle + frac * arc.span;
          const wave = Math.sin(a * arc.waveFreq + t * 0.6) * arc.waveAmp;
          // Taper at edges
          const taper = Math.sin(frac * Math.PI);
          const outerR = arc.radius + wave * taper + arc.width * 0.5 * taper;
          const innerR = arc.radius + wave * taper - arc.width * 0.5 * taper;

          outerPoints.push({ x: cx + Math.cos(a) * outerR, y: cy + Math.sin(a) * outerR });
          innerPoints.push({ x: cx + Math.cos(a) * innerR, y: cy + Math.sin(a) * innerR });
        }

        ctx.beginPath();
        for (let i = 0; i < outerPoints.length; i++) {
          const p = outerPoints[i];
          if (i === 0) ctx.moveTo(p.x, p.y);
          else ctx.lineTo(p.x, p.y);
        }
        for (let i = innerPoints.length - 1; i >= 0; i--) {
          const p = innerPoints[i];
          ctx.lineTo(p.x, p.y);
        }
        ctx.closePath();
        ctx.fillStyle = "#7C3AED";
        ctx.fill();
      }

      // Solid warping blob (on top of arcs)
      ctx.beginPath();
      for (let i = 0; i <= blobPoints; i++) {
        const angle = (i / blobPoints) * Math.PI * 2;
        const warp = blobNoise(angle, t) * 18 * dpr;
        const r = buttonRadius + 6 * dpr + warp;
        const px = cx + Math.cos(angle) * r;
        const py = cy + Math.sin(angle) * r;
        if (i === 0) ctx.moveTo(px, py);
        else ctx.lineTo(px, py);
      }
      ctx.closePath();
      ctx.fillStyle = "#7C3AED";
      ctx.fill();

      frameRef.current = requestAnimationFrame(animate);
    };

    frameRef.current = requestAnimationFrame(animate);
    return () => cancelAnimationFrame(frameRef.current);
  }, []);

  return (
    <button
      onClick={onClick}
      disabled={disabled}
      className="group relative inline-flex items-center justify-center"
      aria-label="Begin dreaming"
    >
      <canvas
        ref={canvasRef}
        className="absolute inset-1/2 -translate-x-1/2 -translate-y-1/2 pointer-events-none group-disabled:opacity-0 transition-opacity duration-500"
      />

      <span className="relative flex items-center justify-center w-36 h-36 md:w-44 md:h-44 rounded-full bg-accent border-2 border-accent transition-all duration-500 group-hover:scale-[1.02] group-active:scale-[0.98] group-disabled:opacity-40 group-disabled:cursor-not-allowed">
        <span className="font-heading text-3xl md:text-4xl font-600 text-white/90 tracking-tight select-none">
          dream
        </span>
      </span>
    </button>
  );
}
