"use client";

import { Dream } from "@/lib/types";

interface DreamCardProps {
  dream: Dream;
  onClick: (dream: Dream) => void;
}

function formatDreamTime(timestamp: string): string {
  const date = new Date(timestamp);
  return date.toLocaleTimeString("en-US", {
    hour: "numeric",
    minute: "2-digit",
    hour12: true,
  }).toLowerCase();
}

export default function DreamCard({ dream, onClick }: DreamCardProps) {
  const preview = dream.narrative.slice(0, 120).trim() + "\u2026";

  return (
    <button
      onClick={() => onClick(dream)}
      className="w-full text-left p-5 rounded-xl bg-dream-card/50 border border-dream-border hover:border-dream-purple/30 hover:bg-dream-card transition-all duration-300 group"
    >
      <div className="flex items-start justify-between gap-3 mb-2">
        <h3 className="font-dream text-lg font-medium text-dream-text group-hover:text-dream-purple transition-colors duration-300 line-clamp-1">
          {dream.title}
        </h3>
        <span className="text-dream-faint text-xs whitespace-nowrap flex-shrink-0">
          {formatDreamTime(dream.timestamp)}
        </span>
      </div>

      <div className="flex items-center gap-2 mb-3">
        <span className="text-dream-muted text-xs px-2 py-0.5 rounded-full bg-dream-surface border border-dream-border">
          {dream.mood}
        </span>
        {dream.dreamDepth > 0 && (
          <span className="text-dream-teal text-xs px-2 py-0.5 rounded-full bg-dream-teal/10 border border-dream-teal/20">
            depth {dream.dreamDepth}
          </span>
        )}
      </div>

      <p className="font-dream text-sm text-dream-muted leading-relaxed italic">
        {preview}
      </p>
    </button>
  );
}
