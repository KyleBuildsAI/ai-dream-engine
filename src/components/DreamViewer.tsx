"use client";

import { useState } from "react";
import { Dream } from "@/lib/types";

interface DreamViewerProps {
  dream: Dream;
  onDreamAgain: () => void;
}

function formatDreamTime(timestamp: string): string {
  return new Date(timestamp)
    .toLocaleTimeString("en-US", {
      hour: "numeric",
      minute: "2-digit",
      hour12: true,
    })
    .toLowerCase();
}

export default function DreamViewer({ dream, onDreamAgain }: DreamViewerProps) {
  const [seedsOpen, setSeedsOpen] = useState(false);
  const paragraphs = dream.narrative.split("\n\n").filter(Boolean);

  return (
    <article className="max-w-[680px] mx-auto animate-fade-up opacity-0">
      <header className="mb-12">
        <div className="flex items-baseline justify-between gap-4 mb-4">
          <h2 className="font-heading text-2xl-fluid font-700 text-text-bright tracking-tight">
            {dream.title}
          </h2>
          <span className="label-caps flex-shrink-0">
            {formatDreamTime(dream.timestamp)}
          </span>
        </div>
        <span className="inline-block px-2.5 py-1 rounded-md text-xs font-body font-medium bg-accent/10 text-accent-soft border border-accent/15">
          {dream.mood}
        </span>
      </header>

      <div className="dream-narrative mb-12">
        {paragraphs.map((p, i) => (
          <p
            key={i}
            className="opacity-0 animate-fade-up"
            style={{ animationDelay: `${i * 0.15 + 0.2}s` }}
          >
            {p}
          </p>
        ))}
      </div>

      <div className="mb-12">
        <button
          onClick={() => setSeedsOpen(!seedsOpen)}
          className="flex items-center gap-2 label-caps hover:text-dim transition-colors duration-200"
        >
          <svg
            className={`w-3 h-3 transition-transform duration-200 ${seedsOpen ? "rotate-90" : ""}`}
            fill="currentColor"
            viewBox="0 0 20 20"
          >
            <path
              fillRule="evenodd"
              d="M7.293 14.707a1 1 0 010-1.414L10.586 10 7.293 6.707a1 1 0 011.414-1.414l4 4a1 1 0 010 1.414l-4 4a1 1 0 01-1.414 0z"
              clipRule="evenodd"
            />
          </svg>
          source seeds
        </button>
        {seedsOpen && (
          <div className="mt-4 flex flex-wrap gap-2 animate-fade-in opacity-0">
            {dream.seeds.map((seed, i) => (
              <span
                key={i}
                className="inline-block px-2.5 py-1 rounded-md text-xs font-body text-muted bg-surface border border-subtle/50"
              >
                {seed}
              </span>
            ))}
          </div>
        )}
      </div>

      <div className="flex justify-center">
        <button
          onClick={onDreamAgain}
          className="px-6 py-2.5 rounded-lg text-sm font-body font-medium text-muted bg-transparent border border-subtle hover:border-accent/30 hover:text-text-primary transition-all duration-300"
        >
          dream again
        </button>
      </div>
    </article>
  );
}
