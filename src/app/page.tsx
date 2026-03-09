"use client";

import { useState, useEffect, useCallback, useRef } from "react";
import { Dream, StreamEvent } from "@/lib/types";
import DreamButton from "@/components/DreamButton";
import DreamProgress from "@/components/DreamProgress";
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

export default function Home() {
  const [dreams, setDreams] = useState<Dream[]>([]);
  const [currentDream, setCurrentDream] = useState<Dream | null>(null);
  const [view, setView] = useState<View>("home");
  const [mounted, setMounted] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // Dreaming state
  const [currentLayer, setCurrentLayer] = useState(1);
  const [dreamStatus, setDreamStatus] = useState("descending");
  const [elapsedMs, setElapsedMs] = useState(0);
  const [streamedLayers, setStreamedLayers] = useState<string[]>([]);
  const startTimeRef = useRef<number>(0);
  const timerRef = useRef<ReturnType<typeof setInterval> | null>(null);

  useEffect(() => {
    setMounted(true);
    setDreams(loadDreams());
  }, []);

  useEffect(() => {
    if (mounted && dreams.length > 0) {
      saveDreams(dreams);
    }
  }, [dreams, mounted]);

  const startTimer = useCallback(() => {
    startTimeRef.current = Date.now();
    timerRef.current = setInterval(() => {
      setElapsedMs(Date.now() - startTimeRef.current);
    }, 1000);
  }, []);

  const stopTimer = useCallback(() => {
    if (timerRef.current) {
      clearInterval(timerRef.current);
      timerRef.current = null;
    }
  }, []);

  const handleDream = useCallback(async () => {
    setView("dreaming");
    setError(null);
    setCurrentLayer(1);
    setDreamStatus("descending");
    setStreamedLayers([]);
    setElapsedMs(0);
    startTimer();

    let seeds: string[] = [];
    const layers: string[] = [];

    try {
      const res = await fetch("/api/dream", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ seedCount: 7 }),
      });

      if (!res.ok || !res.body) {
        throw new Error("Failed to start dreaming");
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
          let event: StreamEvent;
          try {
            event = JSON.parse(line);
          } catch {
            continue;
          }

          switch (event.type) {
            case "meta": {
              const meta = JSON.parse(event.data);
              seeds = meta.seeds;
              break;
            }
            case "layer_start":
              setCurrentLayer(event.layer || 1);
              setDreamStatus(event.data);
              break;
            case "text":
              layers.push(event.data);
              setStreamedLayers([...layers]);
              break;
            case "done": {
              const final = JSON.parse(event.data);
              stopTimer();

              const dream: Dream = {
                id: crypto.randomUUID(),
                timestamp: new Date().toISOString(),
                seeds: final.seeds || seeds,
                narrative: layers.join("\n\n"),
                layers: [...layers],
                title: final.title,
                mood: final.mood,
                durationMs: final.durationMs,
                layerCount: final.layerCount,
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
      stopTimer();
      setError(
        err instanceof Error ? err.message : "the dream slipped away"
      );
      setView("home");
    }
  }, [startTimer, stopTimer]);

  const handleDreamAgain = useCallback(() => {
    setCurrentDream(null);
    setError(null);
    setView("home");
  }, []);

  const handleSelectDream = useCallback((dream: Dream) => {
    setCurrentDream(dream);
    setView("viewing");
  }, []);

  return (
    <main className="min-h-screen px-5 md:px-8">
      {/* Navigation */}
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

      {/* Content */}
      <div className="max-w-[680px] mx-auto pb-20">
        {/* Home / idle state */}
        {view === "home" && (
          <div className="flex flex-col items-center justify-center min-h-[70vh] gap-12">
            <div className="text-center space-y-4 max-w-md">
              <h1 className="font-heading text-hero font-700 text-text-bright">
                dream engine
              </h1>
              <p className="font-body text-sm text-muted leading-relaxed max-w-sm mx-auto">
                One button. The machine dreams for 3&ndash;5 minutes, building
                layer upon layer of surreal narrative through continuous deep
                thought.
              </p>
            </div>

            <DreamButton onClick={handleDream} disabled={false} />

            {error && (
              <div className="glass-panel px-6 py-4 animate-fade-in opacity-0">
                <p className="font-heading text-sm text-accent-soft italic text-center">
                  {error}
                </p>
              </div>
            )}
          </div>
        )}

        {/* Dreaming state */}
        {view === "dreaming" && (
          <div className="min-h-[70vh] flex flex-col">
            <DreamProgress
              currentLayer={currentLayer}
              elapsedMs={elapsedMs}
              status={dreamStatus}
            />

            {/* Live streamed layers */}
            {streamedLayers.length > 0 && (
              <div className="mt-8 glass-panel p-6 md:p-8 animate-fade-in opacity-0">
                <div className="dream-narrative">
                  {streamedLayers.map((layer, i) => {
                    const paragraphs = layer.split("\n\n").filter(Boolean);
                    return (
                      <div key={i} className="mb-8 last:mb-0">
                        {i > 0 && (
                          <div className="flex items-center gap-3 mb-5">
                            <span className="label-caps text-accent-soft/40">
                              layer {i + 1}
                            </span>
                            <span className="flex-1 h-px bg-subtle/30" />
                          </div>
                        )}
                        {paragraphs.map((p, j) => (
                          <p
                            key={j}
                            className="opacity-0 animate-fade-up"
                            style={{ animationDelay: `${j * 0.1}s` }}
                          >
                            {p}
                          </p>
                        ))}
                      </div>
                    );
                  })}
                </div>
              </div>
            )}
          </div>
        )}

        {/* Viewing a completed dream */}
        {view === "viewing" && currentDream && (
          <DreamViewer dream={currentDream} onDreamAgain={handleDreamAgain} />
        )}

        {/* Journal */}
        {view === "journal" && (
          <DreamJournal dreams={dreams} onSelectDream={handleSelectDream} />
        )}
      </div>

      {/* Footer */}
      <footer className="max-w-[680px] mx-auto pb-8 text-center">
        <span className="label-caps text-muted/40">
          powered by continuous thought
        </span>
      </footer>
    </main>
  );
}
