"use client";

import { useEffect, useRef } from "react";

interface DreamButtonProps {
  onClick: () => void;
  disabled: boolean;
}

// Simple 2D noise using layered sine waves (no dependencies)
function noise2d(x: number, y: number): number {
  return (
    Math.sin(x * 1.2 + y * 0.9) * 0.5 +
    Math.sin(x * 0.7 - y * 1.3) * 0.3 +
    Math.sin(x * 2.1 + y * 1.7) * 0.15 +
    Math.cos(x * 0.5 + y * 2.3) * 0.25 +
    Math.sin(x * 3.1 - y * 0.4) * 0.1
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
    const size = 240;
    canvas.width = size * dpr;
    canvas.height = size * dpr;
    canvas.style.width = `${size}px`;
    canvas.style.height = `${size}px`;

    const cx = (size * dpr) / 2;
    const cy = (size * dpr) / 2;
    const baseRadius = 78 * dpr;
    const points = 120;

    const animate = (time: number) => {
      const t = time * 0.0006;
      ctx.clearRect(0, 0, size * dpr, size * dpr);

      // Draw 3 blob layers: outer diffuse, mid glow, inner sharp
      const layers = [
        { warp: 18 * dpr, blur: 8, alpha: 0.12, radiusOffset: 14 * dpr, color: [139, 92, 246] },
        { warp: 14 * dpr, blur: 4, alpha: 0.25, radiusOffset: 6 * dpr, color: [139, 92, 246] },
        { warp: 10 * dpr, blur: 1.5, alpha: 0.55, radiusOffset: 2 * dpr, color: [196, 181, 253] },
      ];

      for (const layer of layers) {
        ctx.save();
        ctx.filter = `blur(${layer.blur}px)`;

        const r = baseRadius + layer.radiusOffset;
        // Build the warped blob path
        ctx.beginPath();
        for (let i = 0; i <= points; i++) {
          const angle = (i / points) * Math.PI * 2;
          const nx = Math.cos(angle) * 2.0 + t;
          const ny = Math.sin(angle) * 2.0 + t * 0.7;
          const warpAmount = noise2d(nx, ny) * layer.warp;
          const px = cx + Math.cos(angle) * (r + warpAmount);
          const py = cy + Math.sin(angle) * (r + warpAmount);
          if (i === 0) ctx.moveTo(px, py);
          else ctx.lineTo(px, py);
        }
        ctx.closePath();

        // Cut out the inside to make it a ring
        ctx.beginPath();
        for (let i = 0; i <= points; i++) {
          const angle = (i / points) * Math.PI * 2;
          const nx = Math.cos(angle) * 2.0 + t;
          const ny = Math.sin(angle) * 2.0 + t * 0.7;
          const warpAmount = noise2d(nx, ny) * layer.warp;
          const outerR = r + warpAmount;
          const px = cx + Math.cos(angle) * outerR;
          const py = cy + Math.sin(angle) * outerR;
          if (i === 0) ctx.moveTo(px, py);
          else ctx.lineTo(px, py);
        }
        // Inner circle (counter-clockwise for cutout)
        for (let i = points; i >= 0; i--) {
          const angle = (i / points) * Math.PI * 2;
          const nx = Math.cos(angle) * 2.0 + t;
          const ny = Math.sin(angle) * 2.0 + t * 0.7;
          const warpAmount = noise2d(nx, ny) * layer.warp * 0.5;
          const innerR = baseRadius - 2 * dpr + warpAmount;
          const px = cx + Math.cos(angle) * innerR;
          const py = cy + Math.sin(angle) * innerR;
          ctx.lineTo(px, py);
        }
        ctx.closePath();

        const [cr, cg, cb] = layer.color;
        ctx.fillStyle = `rgba(${cr}, ${cg}, ${cb}, ${layer.alpha})`;
        ctx.fill();
        ctx.restore();
      }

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
