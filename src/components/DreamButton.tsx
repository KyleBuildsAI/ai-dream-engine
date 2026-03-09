"use client";

import { useEffect, useRef } from "react";

interface DreamButtonProps {
  onClick: () => void;
  disabled: boolean;
}

function blobNoise(angle: number, t: number, seed: number): number {
  return (
    Math.sin(angle * 2 + t * 0.7 + seed) * 0.45 +
    Math.sin(angle * 3 - t * 0.5 + seed * 1.3) * 0.3 +
    Math.sin(angle * 1 + t * 1.1 + seed * 0.7) * 0.25
  );
}

function blobPath(
  ctx: CanvasRenderingContext2D,
  cx: number,
  cy: number,
  radius: number,
  warp: number,
  t: number,
  seed: number,
  points: number,
) {
  for (let i = 0; i <= points; i++) {
    const angle = (i / points) * Math.PI * 2;
    const w = blobNoise(angle, t, seed) * warp;
    const px = cx + Math.cos(angle) * (radius + w);
    const py = cy + Math.sin(angle) * (radius + w);
    if (i === 0) ctx.moveTo(px, py);
    else ctx.lineTo(px, py);
  }
}

function circlePath(
  ctx: CanvasRenderingContext2D,
  cx: number,
  cy: number,
  radius: number,
  points: number,
) {
  // Counter-clockwise for evenodd cutout
  for (let i = points; i >= 0; i--) {
    const angle = (i / points) * Math.PI * 2;
    const px = cx + Math.cos(angle) * radius;
    const py = cy + Math.sin(angle) * radius;
    ctx.lineTo(px, py);
  }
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
    const size = 360;
    canvas.width = size * dpr;
    canvas.height = size * dpr;
    canvas.style.width = `${size}px`;
    canvas.style.height = `${size}px`;

    const cx = (size * dpr) / 2;
    const cy = (size * dpr) / 2;
    const buttonRadius = 80 * dpr;
    const points = 90;

    // Solid purple colors — NO transparency
    const layers = [
      { outerR: buttonRadius + 35 * dpr, innerR: buttonRadius + 15 * dpr, warp: 50 * dpr, seed: 0,   color: "#4C1D95" },
      { outerR: buttonRadius + 15 * dpr, innerR: buttonRadius + 4 * dpr,  warp: 40 * dpr, seed: 2.5, color: "#6D28D9" },
      { outerR: buttonRadius + 4 * dpr,  innerR: buttonRadius,            warp: 30 * dpr, seed: 5.0, color: "#7C3AED" },
    ];

    const animate = (time: number) => {
      const t = time * 0.001;
      ctx.clearRect(0, 0, size * dpr, size * dpr);

      // Draw each layer as a filled ring: warped outer blob, clean inner circle cutout
      for (const layer of layers) {
        ctx.beginPath();
        blobPath(ctx, cx, cy, layer.outerR, layer.warp, t, layer.seed, points);
        ctx.closePath();
        circlePath(ctx, cx, cy, layer.innerR, points);
        ctx.closePath();
        ctx.fillStyle = layer.color;
        ctx.fill("evenodd");
      }

      // Punch out the button area so the button face shows through
      ctx.save();
      ctx.globalCompositeOperation = "destination-out";
      ctx.beginPath();
      ctx.arc(cx, cy, buttonRadius, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();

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

      <span className="relative flex items-center justify-center w-36 h-36 md:w-44 md:h-44 rounded-full bg-gradient-to-b from-accent to-accent-dim border border-accent-glow/30 shadow-glow transition-all duration-500 group-hover:shadow-[0_0_60px_rgba(124,58,237,0.25)] group-hover:scale-[1.02] group-active:scale-[0.98] group-disabled:opacity-40 group-disabled:cursor-not-allowed group-disabled:shadow-none">
        <span className="font-heading text-3xl md:text-4xl font-600 text-white/90 tracking-tight select-none">
          dream
        </span>
      </span>
    </button>
  );
}
