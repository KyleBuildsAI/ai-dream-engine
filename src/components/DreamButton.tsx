"use client";

import { useEffect, useRef } from "react";

interface DreamButtonProps {
  onClick: () => void;
  disabled: boolean;
}

export default function DreamButton({ onClick, disabled }: DreamButtonProps) {
  const borderRef = useRef<HTMLSpanElement>(null);

  useEffect(() => {
    let frame = 0;
    let angle = 0;

    const animate = () => {
      angle += 0.8;
      if (borderRef.current) {
        borderRef.current.style.setProperty("--border-angle", `${angle}deg`);
      }
      frame = requestAnimationFrame(animate);
    };

    frame = requestAnimationFrame(animate);
    return () => cancelAnimationFrame(frame);
  }, []);

  return (
    <button
      onClick={onClick}
      disabled={disabled}
      className="group relative inline-flex items-center justify-center"
      aria-label="Begin dreaming"
    >
      {/* Outer glow ring */}
      <span className="absolute inset-0 rounded-full bg-accent/20 blur-xl scale-110 group-hover:bg-accent/30 transition-all duration-700 group-disabled:opacity-0" />

      {/* Animated living border */}
      <span
        ref={borderRef}
        className="absolute inset-[-3px] rounded-full group-disabled:opacity-0"
        style={{
          background: "conic-gradient(from var(--border-angle, 0deg), transparent 0%, #C4B5FD 10%, #8B5CF6 20%, transparent 40%, transparent 60%, #7C3AED 75%, #C4B5FD 85%, transparent 100%)",
          mask: "radial-gradient(farthest-side, transparent calc(100% - 3px), #fff calc(100% - 2.5px))",
          WebkitMask: "radial-gradient(farthest-side, transparent calc(100% - 3px), #fff calc(100% - 2.5px))",
          opacity: 0.6,
          filter: "blur(0.5px)",
        }}
      />

      {/* Second border layer for depth */}
      <span
        className="absolute inset-[-5px] rounded-full group-disabled:opacity-0"
        style={{
          background: "conic-gradient(from var(--border-angle, 0deg), transparent 0%, #8B5CF6 15%, transparent 35%, transparent 55%, #C4B5FD 70%, transparent 90%)",
          mask: "radial-gradient(farthest-side, transparent calc(100% - 5px), #fff calc(100% - 4px), #fff calc(100% - 3px), transparent calc(100% - 2.5px))",
          WebkitMask: "radial-gradient(farthest-side, transparent calc(100% - 5px), #fff calc(100% - 4px), #fff calc(100% - 3px), transparent calc(100% - 2.5px))",
          opacity: 0.25,
          filter: "blur(2px)",
        }}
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
