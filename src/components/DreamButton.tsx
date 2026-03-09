"use client";

import { useEffect, useRef } from "react";

interface DreamButtonProps {
  onClick: () => void;
  disabled: boolean;
}

interface Particle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  life: number;
  maxLife: number;
  size: number;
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
  const particlesRef = useRef<Particle[]>([]);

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
    const particles = particlesRef.current;

    const spawnParticle = (t: number) => {
      const angle = Math.random() * Math.PI * 2;
      const warp = blobNoise(angle, t) * 18 * dpr;
      const r = buttonRadius + 6 * dpr + warp;
      const speed = (0.3 + Math.random() * 0.5) * dpr;
      particles.push({
        x: cx + Math.cos(angle) * r,
        y: cy + Math.sin(angle) * r,
        vx: Math.cos(angle) * speed + (Math.random() - 0.5) * 0.3 * dpr,
        vy: Math.sin(angle) * speed + (Math.random() - 0.5) * 0.3 * dpr,
        life: 1,
        maxLife: 60 + Math.random() * 60,
        size: (1 + Math.random() * 2) * dpr,
      });
    };

    const animate = (time: number) => {
      const t = time * 0.001;
      ctx.clearRect(0, 0, size * dpr, size * dpr);

      // Pulsing glow halo behind everything
      const pulse = 0.4 + Math.sin(t * 0.8) * 0.15;
      const glowR = buttonRadius + 40 * dpr;
      const gradient = ctx.createRadialGradient(cx, cy, buttonRadius, cx, cy, glowR);
      gradient.addColorStop(0, `rgba(124, 58, 237, ${pulse})`);
      gradient.addColorStop(1, "rgba(124, 58, 237, 0)");
      ctx.fillStyle = gradient;
      ctx.beginPath();
      ctx.arc(cx, cy, glowR, 0, Math.PI * 2);
      ctx.fill();

      // Solid warping blob
      ctx.beginPath();
      for (let i = 0; i <= points; i++) {
        const angle = (i / points) * Math.PI * 2;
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

      // Spawn particles from blob edge
      if (particles.length < 40) {
        spawnParticle(t);
      }

      // Update and draw particles
      for (let i = particles.length - 1; i >= 0; i--) {
        const p = particles[i];
        p.x += p.vx;
        p.y += p.vy;
        p.vy -= 0.01 * dpr;
        p.life -= 1 / p.maxLife;

        if (p.life <= 0) {
          particles.splice(i, 1);
          continue;
        }

        ctx.beginPath();
        ctx.arc(p.x, p.y, p.size * p.life, 0, Math.PI * 2);
        ctx.fillStyle = "#7C3AED";
        ctx.fill();
      }

      frameRef.current = requestAnimationFrame(animate);
    };

    frameRef.current = requestAnimationFrame(animate);
    return () => {
      cancelAnimationFrame(frameRef.current);
      particlesRef.current = [];
    };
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
