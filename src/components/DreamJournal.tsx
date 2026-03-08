"use client";

import { Dream } from "@/lib/types";
import DreamCard from "./DreamCard";

interface DreamJournalProps {
  dreams: Dream[];
  onSelectDream: (dream: Dream) => void;
}

export default function DreamJournal({ dreams, onSelectDream }: DreamJournalProps) {
  if (dreams.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[300px] text-center">
        <p className="font-dream text-xl text-dream-muted italic">
          no dreams yet
        </p>
        <p className="text-dream-faint text-sm mt-2">
          press dream to begin
        </p>
      </div>
    );
  }

  return (
    <div className="max-w-2xl mx-auto space-y-3">
      <h2 className="font-dream text-2xl text-dream-text mb-6">
        dream journal
      </h2>
      <div className="space-y-3">
        {[...dreams].reverse().map((dream) => (
          <DreamCard
            key={dream.id}
            dream={dream}
            onClick={onSelectDream}
          />
        ))}
      </div>
    </div>
  );
}
