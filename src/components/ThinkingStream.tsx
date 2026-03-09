"use client";

import { useEffect, useRef, useMemo } from "react";

interface ThinkingStreamProps {
  text: string;
  isActive: boolean;
}

interface DreamChapter {
  phase: string;
  label: string;
  content: string;
}

const PHASE_CONFIG: Record<string, { label: string; color: string; icon: string }> = {
  DESCENT: { label: "descending", color: "text-indigo-400/70", icon: "~" },
  SHIFT: { label: "shifting", color: "text-violet-400/70", icon: ">>" },
  FORK: { label: "forking", color: "text-purple-400/70", icon: "<>" },
  LOOP: { label: "looping", color: "text-fuchsia-400/70", icon: "@" },
  DEEP: { label: "deep", color: "text-rose-400/70", icon: "*" },
  DISSOLVE: { label: "dissolving", color: "text-slate-400/50", icon: "..." },
};

function parseChapters(text: string): DreamChapter[] {
  if (!text.trim()) return [];

  const phasePattern = /---\s*(DESCENT|SHIFT|FORK|LOOP|DEEP|DISSOLVE)\s*---/g;
  const chapters: DreamChapter[] = [];
  let lastIndex = 0;
  let lastPhase = "";
  let match;

  const beforeFirst = text.slice(0, text.search(phasePattern) === -1 ? text.length : text.search(phasePattern)).trim();
  if (beforeFirst) {
    chapters.push({ phase: "", label: "", content: beforeFirst });
  }

  const allMatches: { phase: string; index: number }[] = [];
  while ((match = phasePattern.exec(text)) !== null) {
    allMatches.push({ phase: match[1], index: match.index });
  }

  for (let i = 0; i < allMatches.length; i++) {
    const current = allMatches[i];
    const headerEnd = text.indexOf("---", current.index + 3);
    const contentStart = headerEnd !== -1 ? headerEnd + 3 : current.index + current.phase.length + 6;
    const contentEnd = i + 1 < allMatches.length ? allMatches[i + 1].index : text.length;
    const content = text.slice(contentStart, contentEnd).trim();

    if (content || i === allMatches.length - 1) {
      chapters.push({ phase: current.phase, label: PHASE_CONFIG[current.phase]?.label || current.phase.toLowerCase(), content });
    }
  }

  return chapters;
}

export default function ThinkingStream({ text, isActive }: ThinkingStreamProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const chapters = useMemo(() => parseChapters(text), [text]);

  useEffect(() => {
    if (containerRef.current) {
      containerRef.current.scrollTop = containerRef.current.scrollHeight;
    }
  }, [text]);

  if (!text && !isActive) return null;

  return (
    <div className="space-y-3">
      <div className="flex items-center gap-3">
        <span className="label-caps text-accent-soft/60">dreaming</span>
        {isActive && (
          <span className="flex items-center gap-2">
            <span className="w-1.5 h-1.5 rounded-full bg-accent-glow/60 animate-pulse-slow" />
            {chapters.length > 0 && chapters[chapters.length - 1].phase && (
              <span className={`text-[10px] font-body tracking-widest uppercase ${PHASE_CONFIG[chapters[chapters.length - 1].phase]?.color || "text-muted/40"}`}>
                {PHASE_CONFIG[chapters[chapters.length - 1].phase]?.label || ""}
              </span>
            )}
          </span>
        )}
      </div>

      <div
        ref={containerRef}
        className="relative max-h-[450px] overflow-y-auto space-y-0"
        style={{ scrollBehavior: "smooth" }}
      >
        {chapters.length === 0 && isActive && (
          <div className="glass-panel p-5">
            <div className="flex items-center gap-2">
              <span className="w-1 h-1 rounded-full bg-accent-glow/40 animate-pulse-slow" />
              <span className="text-xs font-body text-muted/30 italic">falling asleep</span>
            </div>
          </div>
        )}

        {chapters.map((chapter, i) => {
          const config = chapter.phase ? PHASE_CONFIG[chapter.phase] : null;
          const isLast = i === chapters.length - 1;
          const isDissolve = chapter.phase === "DISSOLVE";

          return (
            <div
              key={i}
              className={`relative transition-opacity duration-700 ${isLast && isActive ? "animate-fade-in opacity-0" : ""}`}
            >
              {config && (
                <div className="flex items-center gap-2 py-3">
                  <div className={`h-px flex-1 ${isDissolve ? "bg-subtle/20" : "bg-subtle/40"}`} />
                  <span className={`text-[10px] font-body tracking-[0.2em] uppercase ${config.color}`}>
                    {config.icon} {config.label}
                  </span>
                  <div className={`h-px flex-1 ${isDissolve ? "bg-subtle/20" : "bg-subtle/40"}`} />
                </div>
              )}

              <div className={`
                glass-panel p-4 md:p-5
                ${isDissolve ? "opacity-50" : ""}
                ${chapter.phase === "DEEP" ? "border-rose-500/10" : ""}
              `}>
                <p className={`
                  font-body text-xs leading-[1.8] whitespace-pre-wrap
                  ${isDissolve ? "text-muted/30" : chapter.phase === "DEEP" ? "text-muted/60" : "text-muted/45"}
                `}>
                  {chapter.content}
                  {isLast && isActive && (
                    <span className="inline-block w-[2px] h-3 bg-accent-glow/50 ml-0.5 animate-pulse-slow" />
                  )}
                </p>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
