"use client";

import { useState, useEffect, useCallback } from "react";
import { Dream } from "@/lib/types";
import DreamButton from "@/components/DreamButton";
import DreamViewer from "@/components/DreamViewer";
import DreamJournal from "@/components/DreamJournal";

const STORAGE_KEY = "dream-engine-journal";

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
    /* storage full */
  }
}

type View = "home" | "dreaming" | "viewing" | "journal";

const LOADING_MESSAGES = [
  "closing eyes",
  "letting go",
  "drifting",
  "shapes forming",
  "dreaming",
];

export default function Home() {
  const [dreams, setDreams] = useState<Dream[]>([]);
  const [currentDream, setCurrentDream] = useState<Dream | null>(null);
  const [view, setView] = useState<View>("home");
  const [mounted, setMounted] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [loadingMsg, setLoadingMsg] = useState(0);

  useEffect(() => {
    setMounted(true);
    setDreams(loadDreams());
  }, []);

  useEffect(() => {
    if (mounted && dreams.length > 0) {
      saveDreams(dreams);
    }
  }, [dreams, mounted]);

  useEffect(() => {
    if (view !== "dreaming") return;
    setLoadingMsg(0);
    const interval = setInterval(() => {
      setLoadingMsg((prev) =>
        prev < LOADING_MESSAGES.length - 1 ? prev + 1 : prev
      );
    }, 3000);
    return () => clearInterval(interval);
  }, [view]);

  const handleDream = useCallback(async () => {
    setView("dreaming");
    setError(null);

    try {
      const res = await fetch("/api/dream", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
      });

      if (!res.ok) {
        const data = await res.json().catch(() => ({}));
        throw new Error(data.error || "Dream generation failed");
      }

      const { dream } = await res.json();
      setCurrentDream(dream);
      setDreams((prev) => [...prev, dream]);
      setView("viewing");
    } catch (err) {
      setError(err instanceof Error ? err.message : "the dream slipped away");
      setView("home");
    }
  }, []);

  const handleDreamAgain = useCallback(() => {
    setCurrentDream(null);
    setView("home");
  }, []);

  const handleSelectDream = useCallback((dream: Dream) => {
    setCurrentDream(dream);
    setView("viewing");
  }, []);

  return (
    <main className="min-h-screen px-5 md:px-8">
      <nav className="max-w-[680px] mx-auto flex items-center justify-between py-8 md:py-12">
        <button
          onClick={() => {
            setView("home");
            setCurrentDream(null);
          }}
          className="font-heading text-lg font-500 text-text-primary/80 hover:text-text-primary transition-colors duration-200"
        >
          dream engine
        </button>

        {mounted && dreams.length > 0 && (
          <button
            onClick={() => setView(view === "journal" ? "home" : "journal")}
            className="label-caps hover:text-dim transition-colors duration-200"
          >
            {view === "journal" ? "close" : `journal (${dreams.length})`}
          </button>
        )}
      </nav>

      <div className="max-w-[680px] mx-auto pb-20">
        {view === "home" && (
          <div className="flex flex-col items-center justify-center min-h-[70vh] gap-12">
            <div className="text-center space-y-4 max-w-md">
              <h1 className="font-heading text-hero font-700 text-text-bright">
                dream engine
              </h1>
              <p className="font-body text-sm text-muted leading-relaxed max-w-sm mx-auto">
                Press the button. The machine thinks deeply, then tells you
                what it dreamed.
              </p>
            </div>

            <DreamButton onClick={handleDream} disabled={false} />

            {error && (
              <p className="font-body text-sm text-accent-soft/80 italic text-center animate-fade-in opacity-0">
                {error}
              </p>
            )}
          </div>
        )}

        {view === "dreaming" && (
          <div className="flex flex-col items-center justify-center min-h-[70vh] gap-8">
            <div className="relative flex items-center justify-center w-20 h-20">
              <span className="absolute inset-0 rounded-full bg-accent/10 animate-pulse-slow" />
              <span
                className="absolute inset-3 rounded-full bg-accent/5 animate-pulse-slow"
                style={{ animationDelay: "0.5s" }}
              />
              <span className="w-2 h-2 rounded-full bg-accent-glow/60" />
            </div>
            <p className="font-heading text-xl text-muted/60 italic animate-fade-in opacity-0">
              {LOADING_MESSAGES[loadingMsg]}
            </p>
          </div>
        )}

        {view === "viewing" && currentDream && (
          <DreamViewer dream={currentDream} onDreamAgain={handleDreamAgain} />
        )}

        {view === "journal" && (
          <DreamJournal dreams={dreams} onSelectDream={handleSelectDream} />
        )}
      </div>

      <footer className="max-w-[680px] mx-auto pb-8 text-center">
        <span className="label-caps text-muted/30">
          powered by continuous thought
        </span>
      </footer>
    </main>
  );
}
