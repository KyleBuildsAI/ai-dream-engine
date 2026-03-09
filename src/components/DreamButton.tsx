"use client";

import { useEffect, useRef } from "react";

interface DreamButtonProps {
  onClick: () => void;
  disabled: boolean;
}

// Low-frequency noise for broad, sweeping deformations
function blobNoise(angle: number, t: number, seed: number): number {
  return (
    Math.sin(angle * 2 + t * 0.7 + seed) * 0.45 +
    Math.sin(angle * 3 - t * 0.5 + seed * 1.3) * 0.3 +
    Math.sin(angle * 1 + t * 1.1 + seed * 0.7) * 0.25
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
    const size = 360;
    canvas.width = size * dpr;
    canvas.height = size * dpr;
    canvas.style.width = `${size}px`;
    canvas.style.height = `${size}px`;

    const cx = (size * dpr) / 2;
    const cy = (size * dpr) / 2;
    const baseRadius = 80 * dpr;
    const points = 90;

    const animate = (time: number) => {
      const t = time * 0.001;
      ctx.clearRect(0, 0, size * dpr, size * dpr);

      const layers = [
        { warp: 50 * dpr, blur: 14, alpha: 0.25, radiusOffset: 18 * dpr, color: [124, 58, 237], seed: 0 },
        { warp: 40 * dpr, blur: 6, alpha: 0.45, radiusOffset: 8 * dpr, color: [139, 92, 246], seed: 2.5 },
        { warp: 30 * dpr, blur: 2, alpha: 0.7, radiusOffset: 3 * dpr, color: [167, 139, 250], seed: 5.0 },
      ];

      for (const layer of layers) {
        ctx.save();
        ctx.filter = `blur(${layer.blur}px)`;

        const r = baseRadius + layer.radiusOffset;

        // Outer warped blob (clockwise)
        ctx.beginPath();
        for (let i = 0; i <= points; i++) {
          const angle = (i / points) * Math.PI * 2;
          const warp = blobNoise(angle, t, layer.seed) * layer.warp;
          const px = cx + Math.cos(angle) * (r + warp);
          const py = cy + Math.sin(angle) * (r + warp);
          if (i === 0) ctx.moveTo(px, py);
          else ctx.lineTo(px, py);
        }
        ctx.closePath();

        // Inner cutout (counter-clockwise for evenodd)
        ctx.moveTo(cx + baseRadius - 2 * dpr, cy);
        for (let i = points; i >= 0; i--) {
          const angle = (i / points) * Math.PI * 2;
          const innerR = baseRadius - 2 * dpr;
          const px = cx + Math.cos(angle) * innerR;
          const py = cy + Math.sin(angle) * innerR;
          ctx.lineTo(px, py);
        }
        ctx.closePath();

        const [cr, cg, cb] = layer.color;
        ctx.fillStyle = `rgba(${cr}, ${cg}, ${cb}, ${layer.alpha})`;
        ctx.fill("evenodd");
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
