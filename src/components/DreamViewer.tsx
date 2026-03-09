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

function formatDuration(ms: number): string {
  const min = Math.floor(ms / 60000);
  const sec = Math.floor((ms % 60000) / 1000);
  return `${min}m ${sec}s`;
}

export default function DreamViewer({ dream, onDreamAgain }: DreamViewerProps) {
  const [seedsOpen, setSeedsOpen] = useState(false);
  const [activeLayer, setActiveLayer] = useState<number | null>(null);

  const displayLayers =
    activeLayer !== null ? [dream.layers[activeLayer]] : dream.layers;

  return (
    <article className="max-w-[680px] mx-auto animate-fade-up opacity-0">
      {/* Header */}
      <header className="mb-12 md:mb-16">
        <div className="flex items-baseline justify-between gap-4 mb-4">
          <h2 className="font-heading text-2xl-fluid font-700 text-text-bright tracking-tight">
            {dream.title}
          </h2>
          <span className="label-caps flex-shrink-0">
            {formatDreamTime(dream.timestamp)}
          </span>
        </div>

        <div className="flex items-center gap-3 flex-wrap">
          <span className="inline-block px-2.5 py-1 rounded-md text-xs font-body font-medium bg-accent/10 text-accent-soft border border-accent/15">
            {dream.mood}
          </span>
          <span className="label-caps">
            {dream.layerCount} layers
          </span>
          <span className="w-px h-3 bg-subtle" />
          <span className="label-caps tabular-nums">
            {formatDuration(dream.durationMs)}
          </span>
        </div>
      </header>

      {/* Layer navigation */}
      {dream.layers.length > 1 && (
        <nav className="mb-10 flex items-center gap-2 flex-wrap">
          <button
            onClick={() => setActiveLayer(null)}
            className={`px-3 py-1.5 rounded-md text-xs font-body font-medium transition-all duration-200 ${
              activeLayer === null
                ? "bg-elevated text-text-primary border border-subtle"
                : "text-muted hover:text-text-primary"
            }`}
          >
            full dream
          </button>
          {dream.layers.map((_, i) => (
            <button
              key={i}
              onClick={() => setActiveLayer(i)}
              className={`px-3 py-1.5 rounded-md text-xs font-body font-medium transition-all duration-200 ${
                activeLayer === i
                  ? "bg-elevated text-text-primary border border-subtle"
                  : "text-muted hover:text-text-primary"
              }`}
            >
              layer {i + 1}
            </button>
          ))}
        </nav>
      )}

      {/* Dream narrative */}
      <div className="dream-narrative mb-12">
        {displayLayers.map((layer, i) => {
          const paragraphs = layer.split("\n\n").filter(Boolean);
          return (
            <div key={activeLayer !== null ? activeLayer : i} className="mb-10 last:mb-0">
              {activeLayer === null && dream.layers.length > 1 && (
                <div className="flex items-center gap-3 mb-6">
                  <span className="label-caps text-accent-soft/60">
                    {i === dream.layers.length - 1 ? "final descent" : `layer ${i + 1}`}
                  </span>
                  <span className="flex-1 h-px bg-subtle/50" />
                </div>
              )}
              {paragraphs.map((p, j) => (
                <p
                  key={j}
                  className="opacity-0 animate-fade-up"
                  style={{ animationDelay: `${j * 0.15 + 0.2}s` }}
                >
                  {p}
                </p>
              ))}
            </div>
          );
        })}
      </div>

      {/* Seeds */}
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

      {/* Actions */}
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
