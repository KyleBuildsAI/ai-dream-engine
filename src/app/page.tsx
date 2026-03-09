"use client";

import { useState, useEffect, useCallback, useRef } from "react";
import { Dream } from "@/lib/types";
import DreamButton from "@/components/DreamButton";
import DreamViewer from "@/components/DreamViewer";
import DreamJournal from "@/components/DreamJournal";
import ThinkingStream from "@/components/ThinkingStream";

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
  const [isThinking, setIsThinking] = useState(false);
  const [narrativeText, setNarrativeText] = useState("");
  const [phase, setPhase] = useState<"waiting" | "thinking" | "writing">("waiting");
  const narrativeRef = useRef<HTMLDivElement>(null);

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
    if (narrativeRef.current) {
      narrativeRef.current.scrollTop = narrativeRef.current.scrollHeight;
    }
  }, [narrativeText]);

  const handleDream = useCallback(async () => {
    setView("dreaming");
    setError(null);
    setThinkingText("");
    setNarrativeText("");
    setSeeds([]);
    setIsThinking(false);
    setPhase("waiting");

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
              setIsThinking(true);
              setPhase("thinking");
              break;
            case "thinking":
              setThinkingText((prev) => prev + event.data);
              break;
            case "thinking_end":
              setIsThinking(false);
              break;
            case "text":
              setPhase("writing");
              fullText += event.data;
              setNarrativeText(fullText);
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
          <div className="space-y-8 animate-fade-in opacity-0">
            {/* Seed — single line, minimal */}
            {seeds.length > 0 && (
              <div className="text-center">
                <span className="label-caps block mb-2">seed</span>
                <p className="font-body text-xs text-muted/60 italic max-w-lg mx-auto leading-relaxed">
                  {seeds[0]}
                </p>
              </div>
            )}

            {/* Thinking stream — the visual dream process */}
            {(phase === "thinking" || thinkingText) && (
              <ThinkingStream text={thinkingText} isActive={isThinking} />
            )}

            {/* Narrative stream */}
            {phase === "writing" && narrativeText && (
              <div className="space-y-3">
                <div className="flex items-center gap-2">
                  <div className="h-px flex-1 bg-accent-soft/20" />
                  <span className="label-caps text-accent-soft/40">surfacing</span>
                  <div className="h-px flex-1 bg-accent-soft/20" />
                </div>
                <div ref={narrativeRef} className="glass-panel p-6 md:p-8">
                  <div className="dream-narrative">
                    <p className="whitespace-pre-wrap">{
                      narrativeText
                        .replace(/TITLE:\s*.+/, "")
                        .replace(/MOOD:\s*.+/, "")
                        .trim()
                    }</p>
                  </div>
                </div>
              </div>
            )}

            {/* Waiting state */}
            {phase === "waiting" && (
              <div className="flex flex-col items-center justify-center py-20 gap-6">
                <div className="relative flex items-center justify-center w-16 h-16">
                  <span className="absolute inset-0 rounded-full bg-accent/10 animate-pulse-slow" />
                  <span className="w-2 h-2 rounded-full bg-accent-glow/60" />
                </div>
                <p className="font-heading text-lg text-muted/50 italic">
                  falling asleep
                </p>
              </div>
            )}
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
