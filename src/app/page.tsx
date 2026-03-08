"use client";

import { useState, useEffect, useCallback } from "react";
import { Dream } from "@/lib/types";
import { generateSeeds } from "@/lib/seeds";
import DreamControls from "@/components/DreamControls";
import DreamViewer from "@/components/DreamViewer";
import DreamJournal from "@/components/DreamJournal";
import LoadingDream from "@/components/LoadingDream";
import SeedDisplay from "@/components/SeedDisplay";

const STORAGE_KEY = "ai-dream-engine-journal";
const COOLDOWN_MS = 5000;

function loadDreams(): Dream[] {
  if (typeof window === "undefined") return [];
  try {
    const stored = localStorage.getItem(STORAGE_KEY);
    return stored ? JSON.parse(stored) : [];
  } catch {
    return [];
  }
}

function saveDreams(dreams: Dream[]) {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(dreams));
  } catch {
    // localStorage full or unavailable
  }
}

type View = "dream" | "journal";

export default function Home() {
  const [dreams, setDreams] = useState<Dream[]>([]);
  const [currentDream, setCurrentDream] = useState<Dream | null>(null);
  const [previewSeeds, setPreviewSeeds] = useState<string[]>([]);
  const [seedsVisible, setSeedsVisible] = useState(true);
  const [isLoading, setIsLoading] = useState(false);
  const [cooldown, setCooldown] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [view, setView] = useState<View>("dream");
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
    setDreams(loadDreams());
    setPreviewSeeds(generateSeeds(5));
  }, []);

  useEffect(() => {
    if (mounted && dreams.length > 0) {
      saveDreams(dreams);
    }
  }, [dreams, mounted]);

  const handleDream = useCallback(
    async (seedCount: number, customSeeds?: string[]) => {
      setIsLoading(true);
      setError(null);
      setCurrentDream(null);
      setView("dream");

      try {
        const body: Record<string, unknown> = { seedCount };
        if (customSeeds && customSeeds.length > 0) {
          const randomSeeds = generateSeeds(
            Math.max(0, seedCount - customSeeds.length)
          );
          body.customSeeds = [...customSeeds, ...randomSeeds].slice(
            0,
            seedCount
          );
        }

        const res = await fetch("/api/dream", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(body),
        });

        if (!res.ok) {
          throw new Error("Dream generation failed");
        }

        const data = await res.json();
        setCurrentDream(data.dream);
        setDreams((prev) => [...prev, data.dream]);

        setCooldown(true);
        setTimeout(() => setCooldown(false), COOLDOWN_MS);
      } catch {
        setError("The dream slipped away\u2026");
      } finally {
        setIsLoading(false);
      }
    },
    []
  );

  const handleGoDeeper = useCallback(async (dream: Dream) => {
    setIsLoading(true);
    setError(null);
    setView("dream");

    try {
      const res = await fetch("/api/dream-deeper", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ parentDream: dream }),
      });

      if (!res.ok) {
        throw new Error("Failed to go deeper");
      }

      const data = await res.json();
      setCurrentDream(data.dream);
      setDreams((prev) => [...prev, data.dream]);

      setCooldown(true);
      setTimeout(() => setCooldown(false), COOLDOWN_MS);
    } catch {
      setError("The dream slipped away\u2026");
    } finally {
      setIsLoading(false);
    }
  }, []);

  const handleDreamAgain = useCallback(() => {
    setCurrentDream(null);
    setPreviewSeeds(generateSeeds(5));
    setError(null);
  }, []);

  const handleSelectDream = useCallback((dream: Dream) => {
    setCurrentDream(dream);
    setView("dream");
  }, []);

  return (
    <main className="relative z-10 min-h-screen px-4 py-8 md:py-16">
      <div className="max-w-4xl mx-auto">
        {/* Header */}
        <header className="text-center mb-12 md:mb-16">
          <h1 className="font-dream text-4xl md:text-6xl font-semibold text-dream-text tracking-tight mb-3">
            dream engine
          </h1>
          <p className="text-dream-muted text-sm md:text-base">
            let the machine dream
          </p>

          {/* View toggle */}
          {mounted && dreams.length > 0 && (
            <div className="flex items-center justify-center gap-1 mt-6">
              <button
                onClick={() => setView("dream")}
                className={`px-4 py-1.5 rounded-full text-sm transition-all duration-300 ${
                  view === "dream"
                    ? "bg-dream-surface text-dream-text border border-dream-border"
                    : "text-dream-faint hover:text-dream-muted"
                }`}
              >
                dream
              </button>
              <button
                onClick={() => setView("journal")}
                className={`px-4 py-1.5 rounded-full text-sm transition-all duration-300 ${
                  view === "journal"
                    ? "bg-dream-surface text-dream-text border border-dream-border"
                    : "text-dream-faint hover:text-dream-muted"
                }`}
              >
                journal ({dreams.length})
              </button>
            </div>
          )}
        </header>

        {/* Main content */}
        {view === "journal" ? (
          <DreamJournal dreams={dreams} onSelectDream={handleSelectDream} />
        ) : (
          <div className="space-y-12">
            {/* Controls - only show when not viewing a dream */}
            {!currentDream && !isLoading && (
              <>
                <DreamControls
                  onDream={handleDream}
                  onPreviewSeeds={setPreviewSeeds}
                  isLoading={isLoading}
                  cooldown={cooldown}
                />

                {/* Preview seeds */}
                {previewSeeds.length > 0 && (
                  <div className="max-w-2xl mx-auto">
                    <SeedDisplay
                      seeds={previewSeeds}
                      visible={seedsVisible}
                      onToggle={() => setSeedsVisible(!seedsVisible)}
                    />
                  </div>
                )}
              </>
            )}

            {/* Error */}
            {error && (
              <div className="text-center animate-fade-in">
                <p className="font-dream text-xl text-dream-muted italic">
                  {error}
                </p>
                <button
                  onClick={handleDreamAgain}
                  className="mt-4 px-6 py-2 rounded-lg bg-dream-surface border border-dream-border text-dream-muted text-sm hover:bg-dream-card hover:text-dream-text transition-all duration-300"
                >
                  try again
                </button>
              </div>
            )}

            {/* Loading */}
            {isLoading && <LoadingDream />}

            {/* Current dream */}
            {currentDream && !isLoading && (
              <DreamViewer
                dream={currentDream}
                onDreamAgain={handleDreamAgain}
                onGoDeeper={handleGoDeeper}
                isLoading={isLoading}
              />
            )}
          </div>
        )}

        {/* Footer */}
        <footer className="text-center mt-16 md:mt-24 pb-8">
          <p className="text-dream-faint text-xs">
            powered by wandering neurons
          </p>
        </footer>
      </div>
    </main>
  );
}
