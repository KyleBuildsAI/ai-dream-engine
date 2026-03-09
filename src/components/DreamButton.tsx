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

function drawBlob(
  ctx: CanvasRenderingContext2D,
  cx: number,
  cy: number,
  radius: number,
  warpAmount: number,
  t: number,
  seed: number,
  points: number,
) {
  ctx.beginPath();
  for (let i = 0; i <= points; i++) {
    const angle = (i / points) * Math.PI * 2;
    const warp = blobNoise(angle, t, seed) * warpAmount;
    const r = radius + warp;
    const px = cx + Math.cos(angle) * r;
    const py = cy + Math.sin(angle) * r;
    if (i === 0) ctx.moveTo(px, py);
    else ctx.lineTo(px, py);
  }
  ctx.closePath();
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

    const animate = (time: number) => {
      const t = time * 0.001;
      ctx.clearRect(0, 0, size * dpr, size * dpr);

      // Draw blob layers from outermost to innermost (no canvas blur)
      // Each layer is multiple passes at decreasing opacity for soft glow
      const layers = [
        { baseR: buttonRadius + 20 * dpr, warp: 50 * dpr, seed: 0, passes: [
          { expand: 16 * dpr, alpha: 0.08, color: "124, 58, 237" },
          { expand: 10 * dpr, alpha: 0.12, color: "124, 58, 237" },
          { expand: 4 * dpr,  alpha: 0.18, color: "139, 92, 246" },
          { expand: 0,        alpha: 0.25, color: "139, 92, 246" },
        ]},
        { baseR: buttonRadius + 8 * dpr, warp: 40 * dpr, seed: 2.5, passes: [
          { expand: 10 * dpr, alpha: 0.10, color: "139, 92, 246" },
          { expand: 5 * dpr,  alpha: 0.20, color: "139, 92, 246" },
          { expand: 0,        alpha: 0.40, color: "167, 139, 250" },
        ]},
        { baseR: buttonRadius + 3 * dpr, warp: 30 * dpr, seed: 5.0, passes: [
          { expand: 4 * dpr, alpha: 0.25, color: "167, 139, 250" },
          { expand: 0,       alpha: 0.65, color: "196, 181, 253" },
        ]},
      ];

      for (const layer of layers) {
        for (const pass of layer.passes) {
          ctx.save();
          drawBlob(ctx, cx, cy, layer.baseR + pass.expand, layer.warp, t, layer.seed, points);
          ctx.fillStyle = `rgba(${pass.color}, ${pass.alpha})`;
          ctx.fill();
          ctx.restore();
        }
      }

      // Punch out the center so the button face shows through
      ctx.save();
      ctx.globalCompositeOperation = "destination-out";
      ctx.beginPath();
      ctx.arc(cx, cy, buttonRadius - 1 * dpr, 0, Math.PI * 2);
      ctx.fillStyle = "rgba(0, 0, 0, 1)";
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
      {/* Canvas blob border */}
      <canvas
        ref={canvasRef}
        className="absolute inset-1/2 -translate-x-1/2 -translate-y-1/2 pointer-events-none group-disabled:opacity-0 transition-opacity duration-500"
      />

      {/* Button body */}
      <span className="relative flex items-center justify-center w-36 h-36 md:w-44 md:h-44 rounded-full bg-gradient-to-b from-accent to-accent-dim border border-accent-glow/30 shadow-glow transition-all duration-500 group-hover:shadow-[0_0_60px_rgba(124,58,237,0.25)] group-hover:scale-[1.02] group-active:scale-[0.98] group-disabled:opacity-40 group-disabled:cursor-not-allowed group-disabled:shadow-none">
        <span className="font-heading text-3xl md:text-4xl font-600 text-white/90 tracking-tight select-none">
          dream
        </span>
      </span>
    </button>
  );
}
