"use client";

import { useState } from "react";
import { Dream } from "@/lib/types";
import SeedDisplay from "./SeedDisplay";

interface DreamViewerProps {
  dream: Dream;
  onDreamAgain: () => void;
  onGoDeeper: (dream: Dream) => void;
  isLoading: boolean;
}

const MOOD_COLORS: Record<string, string> = {
  melancholy: "text-blue-300 bg-blue-500/10 border-blue-500/20",
  wonder: "text-amber-300 bg-amber-500/10 border-amber-500/20",
  unease: "text-rose-300 bg-rose-500/10 border-rose-500/20",
  nostalgia: "text-orange-300 bg-orange-500/10 border-orange-500/20",
  serenity: "text-teal-300 bg-teal-500/10 border-teal-500/20",
  dread: "text-red-300 bg-red-500/10 border-red-500/20",
  longing: "text-purple-300 bg-purple-500/10 border-purple-500/20",
  awe: "text-yellow-300 bg-yellow-500/10 border-yellow-500/20",
  tenderness: "text-pink-300 bg-pink-500/10 border-pink-500/20",
  disorientation: "text-cyan-300 bg-cyan-500/10 border-cyan-500/20",
  calm: "text-emerald-300 bg-emerald-500/10 border-emerald-500/20",
  bittersweet: "text-violet-300 bg-violet-500/10 border-violet-500/20",
};

function getMoodStyle(mood: string): string {
  const key = mood.toLowerCase().trim();
  return (
    MOOD_COLORS[key] ||
    "text-dream-purple bg-dream-purple/10 border-dream-purple/20"
  );
}

export default function DreamViewer({
  dream,
  onDreamAgain,
  onGoDeeper,
  isLoading,
}: DreamViewerProps) {
  const [seedsVisible, setSeedsVisible] = useState(false);
  const paragraphs = dream.narrative.split("\n\n").filter(Boolean);

  return (
    <div className="max-w-3xl mx-auto space-y-8 animate-fade-in">
      <div className="space-y-4">
        <div className="flex items-start justify-between gap-4 flex-wrap">
          <h2 className="font-dream text-3xl md:text-4xl font-semibold text-dream-text tracking-tight">
            {dream.title}
          </h2>
          <div className="flex items-center gap-2 flex-shrink-0">
            <span
              className={`inline-block px-3 py-1 rounded-full text-xs font-medium border ${getMoodStyle(dream.mood)}`}
            >
              {dream.mood}
            </span>
            {dream.dreamDepth > 0 && (
              <span className="inline-block px-3 py-1 rounded-full text-xs font-medium text-dream-teal bg-dream-teal/10 border border-dream-teal/20">
                depth {dream.dreamDepth}
              </span>
            )}
          </div>
        </div>

        <SeedDisplay
          seeds={dream.seeds}
          visible={seedsVisible}
          onToggle={() => setSeedsVisible(!seedsVisible)}
        />
      </div>

      <div className="space-y-6">
        {paragraphs.map((paragraph, i) => (
          <p
            key={i}
            className={`dream-text dream-paragraph text-dream-text/90 stagger-${i + 1}`}
            style={{ animationDelay: `${i * 0.2 + 0.3}s` }}
          >
            {paragraph}
          </p>
        ))}
      </div>

      <div className="flex items-center justify-center gap-4 pt-4">
        <button
          onClick={() => onGoDeeper(dream)}
          disabled={isLoading}
          className="px-6 py-2.5 rounded-lg bg-dream-surface border border-dream-teal/30 text-dream-teal text-sm font-medium hover:bg-dream-teal/10 hover:border-dream-teal/50 transition-all duration-300 disabled:opacity-40 disabled:cursor-not-allowed"
        >
          go deeper
        </button>
        <button
          onClick={onDreamAgain}
          disabled={isLoading}
          className="px-6 py-2.5 rounded-lg bg-dream-surface border border-dream-purple/30 text-dream-purple text-sm font-medium hover:bg-dream-purple/10 hover:border-dream-purple/50 transition-all duration-300 disabled:opacity-40 disabled:cursor-not-allowed"
        >
          dream again
        </button>
      </div>
    </div>
  );
}
