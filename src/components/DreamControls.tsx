"use client";

import { useState } from "react";
import { generateSeeds } from "@/lib/seeds";

interface DreamControlsProps {
  onDream: (seedCount: number, customSeeds?: string[]) => void;
  onPreviewSeeds: (seeds: string[]) => void;
  isLoading: boolean;
  cooldown: boolean;
}

const SEED_COUNTS = [3, 5, 7, 9];

export default function DreamControls({
  onDream,
  onPreviewSeeds,
  isLoading,
  cooldown,
}: DreamControlsProps) {
  const [seedCount, setSeedCount] = useState(5);
  const [customSeedText, setCustomSeedText] = useState("");

  function handleDream() {
    const custom = customSeedText.trim()
      ? customSeedText
          .split(",")
          .map((s) => s.trim())
          .filter(Boolean)
      : undefined;
    onDream(seedCount, custom);
  }

  function handleShuffle() {
    const seeds = generateSeeds(seedCount);
    onPreviewSeeds(seeds);
  }

  const disabled = isLoading || cooldown;

  return (
    <div className="flex flex-col items-center gap-6">
      <div className="flex items-center gap-3">
        <span className="text-dream-faint text-sm">seeds:</span>
        {SEED_COUNTS.map((count) => (
          <button
            key={count}
            onClick={() => setSeedCount(count)}
            className={`w-9 h-9 rounded-full text-sm font-medium transition-all duration-300 ${
              seedCount === count
                ? "bg-dream-purple text-white shadow-lg shadow-dream-purple/25"
                : "bg-dream-surface text-dream-muted hover:bg-dream-card hover:text-dream-text border border-dream-border"
            }`}
          >
            {count}
          </button>
        ))}
      </div>

      <div className="w-full max-w-md">
        <input
          type="text"
          placeholder="inject custom seeds (comma-separated, optional)"
          value={customSeedText}
          onChange={(e) => setCustomSeedText(e.target.value)}
          className="w-full bg-dream-surface border border-dream-border rounded-lg px-4 py-2.5 text-sm text-dream-text placeholder:text-dream-faint focus:outline-none focus:border-dream-purple/50 focus:ring-1 focus:ring-dream-purple/25 transition-all duration-300"
        />
      </div>

      <div className="flex items-center gap-4">
        <button
          onClick={handleShuffle}
          disabled={disabled}
          className="px-5 py-2.5 rounded-lg bg-dream-surface border border-dream-border text-dream-muted text-sm hover:bg-dream-card hover:text-dream-text hover:border-dream-purple/30 transition-all duration-300 disabled:opacity-40 disabled:cursor-not-allowed"
        >
          shuffle seeds
        </button>

        <button
          onClick={handleDream}
          disabled={disabled}
          className="breathing-button px-8 py-3 rounded-full bg-gradient-to-r from-dream-purple to-dream-purple-dim text-white font-medium text-lg shadow-lg shadow-dream-purple/25 hover:shadow-dream-purple/40 transition-all duration-300 disabled:opacity-40 disabled:cursor-not-allowed disabled:animate-none"
        >
          {isLoading ? "dreaming\u2026" : cooldown ? "surfacing\u2026" : "dream"}
        </button>
      </div>
    </div>
  );
}
