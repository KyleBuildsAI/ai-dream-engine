"use client";

import { Dream } from "@/lib/types";

interface DreamJournalProps {
  dreams: Dream[];
  onSelectDream: (dream: Dream) => void;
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

export default function DreamJournal({
  dreams,
  onSelectDream,
}: DreamJournalProps) {
  if (dreams.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center py-20">
        <p className="font-heading text-xl-fluid text-muted italic">
          no dreams yet
        </p>
      </div>
    );
  }

  return (
    <div className="max-w-[680px] mx-auto">
      <h2 className="font-heading text-2xl-fluid font-600 text-text-bright mb-10 tracking-tight">
        dream journal
      </h2>

      <div className="space-y-1">
        {[...dreams].reverse().map((dream, i) => {
          const preview = dream.narrative.slice(0, 100).trim();
          return (
            <button
              key={dream.id}
              onClick={() => onSelectDream(dream)}
              className="w-full text-left group opacity-0 animate-fade-up"
              style={{ animationDelay: `${i * 0.06}s` }}
            >
              <div className="flex items-start gap-4 md:gap-6 py-5 px-4 -mx-4 rounded-lg hover:bg-white/[0.02] transition-colors duration-200">
                {/* Time column */}
                <span className="label-caps pt-1 w-16 flex-shrink-0 tabular-nums text-right">
                  {formatDreamTime(dream.timestamp)}
                </span>

                {/* Content */}
                <div className="flex-1 min-w-0">
                  <h3 className="font-heading text-lg font-500 text-text-primary group-hover:text-accent-soft transition-colors duration-200 mb-1 truncate">
                    {dream.title}
                  </h3>
                  <p className="font-heading text-sm text-muted/70 italic leading-relaxed line-clamp-2">
                    {preview}&hellip;
                  </p>
                </div>

                {/* Meta */}
                <div className="flex items-center gap-3 flex-shrink-0 pt-1">
                  <span className="label-caps">
                    {dream.layerCount}L
                  </span>
                  <span className="label-caps tabular-nums">
                    {formatDuration(dream.durationMs)}
                  </span>
                </div>
              </div>

              {/* Divider */}
              <div className="ml-20 md:ml-[5.5rem] h-px bg-subtle/40" />
            </button>
          );
        })}
      </div>
    </div>
  );
}
