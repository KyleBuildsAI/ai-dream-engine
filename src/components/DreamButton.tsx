"use client";

interface DreamButtonProps {
  onClick: () => void;
  disabled: boolean;
}

export default function DreamButton({ onClick, disabled }: DreamButtonProps) {
  return (
    <button
      onClick={onClick}
      disabled={disabled}
      className="group relative inline-flex items-center justify-center"
      aria-label="Begin dreaming"
    >
      {/* Outer glow ring */}
      <span className="absolute inset-0 rounded-full bg-accent/20 blur-xl scale-110 group-hover:bg-accent/30 transition-all duration-700 group-disabled:opacity-0" />

      {/* Button body */}
      <span className="relative flex items-center justify-center w-36 h-36 md:w-44 md:h-44 rounded-full bg-gradient-to-b from-accent to-accent-dim border border-accent-glow/30 shadow-glow transition-all duration-500 group-hover:shadow-[0_0_60px_rgba(124,58,237,0.25)] group-hover:scale-[1.02] group-active:scale-[0.98] group-disabled:opacity-40 group-disabled:cursor-not-allowed group-disabled:shadow-none">
        <span className="font-heading text-3xl md:text-4xl font-600 text-white/90 tracking-tight select-none">
          dream
        </span>
      </span>
    </button>
  );
}
