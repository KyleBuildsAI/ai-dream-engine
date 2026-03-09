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
    const points = 120;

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

      // Outer orbiting ring — one continuous warped circle that slowly rotates
      const spin = t * 0.12;
      const ringRadius = buttonRadius + 28 * dpr;
      const ringWidth = 10 * dpr;

      // Outer edge
      ctx.beginPath();
      for (let i = 0; i <= points; i++) {
        const angle = (i / points) * Math.PI * 2;
        const wave = Math.sin(angle * 3 + spin * 3) * 8 * dpr +
                     Math.sin(angle * 2 - spin * 2) * 5 * dpr;
        const r = ringRadius + wave + ringWidth * 0.5;
        ctx.lineTo(cx + Math.cos(angle + spin) * r, cy + Math.sin(angle + spin) * r);
      }
      ctx.closePath();

      // Inner edge (reverse winding)
      ctx.moveTo(cx + Math.cos(spin) * (ringRadius - ringWidth * 0.5), cy + Math.sin(spin) * (ringRadius - ringWidth * 0.5));
      for (let i = points; i >= 0; i--) {
        const angle = (i / points) * Math.PI * 2;
        const wave = Math.sin(angle * 3 + spin * 3) * 8 * dpr +
                     Math.sin(angle * 2 - spin * 2) * 5 * dpr;
        const r = ringRadius + wave - ringWidth * 0.5;
        ctx.lineTo(cx + Math.cos(angle + spin) * r, cy + Math.sin(angle + spin) * r);
      }
      ctx.closePath();

      ctx.fillStyle = "#7C3AED";
      ctx.fill("evenodd");

      // Inner warping blob (on top)
      ctx.beginPath();
      for (let i = 0; i <= points; i++) {
        const angle = (i / points) * Math.PI * 2;
        const warp = blobNoise(angle, t) * 18 * dpr;
        const r = buttonRadius + 6 * dpr + warp;
        ctx.lineTo(cx + Math.cos(angle) * r, cy + Math.sin(angle) * r);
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
