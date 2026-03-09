"use client";

import { useEffect, useRef } from "react";

interface DreamButtonProps {
  onClick: () => void;
  disabled: boolean;
}

export default function DreamButton({ onClick, disabled }: DreamButtonProps) {
  const buttonRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    let frame = 0;
    let angle = 0;

    const animate = () => {
      angle += 0.8;
      if (buttonRef.current) {
        buttonRef.current.style.setProperty("--border-angle", `${angle}deg`);
      }
      frame = requestAnimationFrame(animate);
    };

    frame = requestAnimationFrame(animate);
    return () => cancelAnimationFrame(frame);
  }, []);

  return (
    <button
      ref={buttonRef}
      onClick={onClick}
      disabled={disabled}
      className="group relative inline-flex items-center justify-center"
      aria-label="Begin dreaming"
    >
      {/* Outer glow ring */}
      <span className="absolute inset-0 rounded-full bg-accent/20 blur-xl scale-110 group-hover:bg-accent/30 transition-all duration-700 group-disabled:opacity-0" />

      {/* Animated living border — inner ring */}
      <span
        className="absolute inset-[-6px] rounded-full group-disabled:opacity-0"
        style={{
          background: "conic-gradient(from var(--border-angle, 0deg), transparent 0%, #C4B5FD 10%, #8B5CF6 20%, transparent 40%, transparent 60%, #7C3AED 75%, #C4B5FD 85%, transparent 100%)",
          mask: "radial-gradient(farthest-side, transparent calc(100% - 6px), #fff calc(100% - 5px))",
          WebkitMask: "radial-gradient(farthest-side, transparent calc(100% - 6px), #fff calc(100% - 5px))",
          opacity: 0.7,
          filter: "blur(1px)",
        }}
      />

      {/* Middle glow layer */}
      <span
        className="absolute inset-[-14px] rounded-full group-disabled:opacity-0"
        style={{
          background: "conic-gradient(from var(--border-angle, 0deg), transparent 0%, #8B5CF6 12%, #7C3AED 22%, transparent 38%, transparent 55%, #C4B5FD 68%, #8B5CF6 80%, transparent 95%)",
          mask: "radial-gradient(farthest-side, transparent calc(100% - 10px), #fff calc(100% - 7px), #fff calc(100% - 4px), transparent calc(100% - 1px))",
          WebkitMask: "radial-gradient(farthest-side, transparent calc(100% - 10px), #fff calc(100% - 7px), #fff calc(100% - 4px), transparent calc(100% - 1px))",
          opacity: 0.35,
          filter: "blur(3px)",
        }}
      />

      {/* Outer aurora layer */}
      <span
        className="absolute inset-[-22px] rounded-full group-disabled:opacity-0"
        style={{
          background: "conic-gradient(from var(--border-angle, 0deg), transparent 0%, #8B5CF6 15%, transparent 35%, transparent 50%, #C4B5FD 65%, #7C3AED 78%, transparent 95%)",
          mask: "radial-gradient(farthest-side, transparent calc(100% - 14px), #fff calc(100% - 10px), #fff calc(100% - 5px), transparent calc(100% - 1px))",
          WebkitMask: "radial-gradient(farthest-side, transparent calc(100% - 14px), #fff calc(100% - 10px), #fff calc(100% - 5px), transparent calc(100% - 1px))",
          opacity: 0.18,
          filter: "blur(6px)",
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
