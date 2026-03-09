"use client";

import { useState, useEffect, useCallback } from "react";
import { Dream, DreamPhase } from "@/lib/types";
import { parsePhase } from "@/lib/parsePhase";
import DreamButton from "@/components/DreamButton";
import DreamViewer from "@/components/DreamViewer";
import DreamJournal from "@/components/DreamJournal";
import DreamCanvas from "@/components/DreamCanvas";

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

export default function Home() {
  const [dreams, setDreams] = useState<Dream[]>([]);
  const [currentDream, setCurrentDream] = useState<Dream | null>(null);
  const [view, setView] = useState<View>("home");
  const [mounted, setMounted] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const [seeds, setSeeds] = useState<string[]>([]);
  const [thinkingText, setThinkingText] = useState("");
  const [dreamPhase, setDreamPhase] = useState<DreamPhase>("IDLE");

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
    if (thinkingText) {
      setDreamPhase(parsePhase(thinkingText));
    }
  }, [thinkingText]);

  const handleDream = useCallback(async () => {
    setView("dreaming");
    setError(null);
    setThinkingText("");
    setSeeds([]);
    setDreamPhase("IDLE");

    let fullText = "";
    let dreamSeeds: string[] = [];

    try {
      const res = await fetch("/api/dream", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
      });

      if (!res.ok || !res.body) {
        throw new Error("Dream generation failed");
      }

      const reader = res.body.getReader();
      const decoder = new TextDecoder();
      let buffer = "";

      while (true) {
        const { done, value } = await reader.read();
        if (done) break;

        buffer += decoder.decode(value, { stream: true });
        const lines = buffer.split("\n");
        buffer = lines.pop() || "";

        for (const line of lines) {
          if (!line.trim()) continue;
          let event;
          try {
            event = JSON.parse(line);
          } catch {
            continue;
          }

          switch (event.type) {
            case "seeds":
              dreamSeeds = event.data;
              setSeeds(event.data);
              break;
            case "thinking_start":
              break;
            case "thinking":
              setThinkingText((prev) => prev + event.data);
              break;
            case "thinking_end":
              break;
            case "text":
              fullText += event.data;
              break;
            case "done": {
              const titleMatch = fullText.match(/TITLE:\s*(.+)/);
              const moodMatch = fullText.match(/MOOD:\s*(.+)/);
              const narrative = fullText
                .replace(/TITLE:\s*.+/, "")
                .replace(/MOOD:\s*.+/, "")
                .trim();

              const dream: Dream = {
                id: crypto.randomUUID(),
                timestamp: new Date().toISOString(),
                seeds: dreamSeeds,
                narrative,
                title: titleMatch?.[1]?.trim() || "Untitled Dream",
                mood: moodMatch?.[1]?.trim() || "unknown",
              };

              setCurrentDream(dream);
              setDreams((prev) => [...prev, dream]);
              setView("viewing");
              break;
            }
            case "error":
              throw new Error(event.data);
          }
        }
      }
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
      <nav className="max-w-[780px] mx-auto flex items-center justify-between py-8 md:py-12">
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

      <div className="max-w-[780px] mx-auto pb-20">
        {view === "home" && (
          <div className="flex flex-col items-center justify-center min-h-[70vh] gap-12">
            <div className="text-center space-y-4 max-w-md">
              <h1 className="font-heading text-hero font-700 text-text-bright">
                dream engine
              </h1>
              <p className="font-body text-sm text-muted leading-relaxed max-w-sm mx-auto">
                Press the button. Watch the machine dream. Then read what it saw.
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
          <div className="animate-fade-in opacity-0">
            <DreamCanvas phase={dreamPhase} seed={seeds[0] || ""} />
          </div>
        )}

        {view === "viewing" && currentDream && (
          <DreamViewer dream={currentDream} onDreamAgain={handleDreamAgain} />
        )}

        {view === "journal" && (
          <DreamJournal dreams={dreams} onSelectDream={handleSelectDream} />
        )}
      </div>

      <footer className="max-w-[780px] mx-auto pb-8 text-center">
        <span className="label-caps text-muted/30">
          powered by continuous thought
        </span>
      </footer>
    </main>
  );
}
