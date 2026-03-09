"use client";

import { useState, useEffect } from "react";

interface DreamProgressProps {
  currentLayer: number;
  elapsedMs: number;
  status: string;
}

const PHASE_MESSAGES: Record<string, string[]> = {
  descending: [
    "eyes closing",
    "thoughts dissolving",
    "the surface falls away",
  ],
  "falling deeper": [
    "deeper now",
    "the architecture reveals itself",
    "gravity shifts",
    "scenes bleeding into scenes",
    "the edges blur",
    "something stirs underneath",
  ],
  "final descent": [
    "the deepest layer",
    "everything converges",
    "almost making sense",
  ],
};

function formatElapsed(ms: number): string {
  const totalSec = Math.floor(ms / 1000);
  const min = Math.floor(totalSec / 60);
  const sec = totalSec % 60;
  return `${min}:${sec.toString().padStart(2, "0")}`;
}

export default function DreamProgress({
  currentLayer,
  elapsedMs,
  status,
}: DreamProgressProps) {
  const [msgIndex, setMsgIndex] = useState(0);
  const messages = PHASE_MESSAGES[status] || PHASE_MESSAGES["falling deeper"];

  useEffect(() => {
    setMsgIndex(0);
  }, [status]);

  useEffect(() => {
    const interval = setInterval(() => {
      setMsgIndex((prev) =>
        prev < messages.length - 1 ? prev + 1 : prev
      );
    }, 3000);
    return () => clearInterval(interval);
  }, [messages]);

  return (
    <div className="flex flex-col items-center gap-6 py-8 animate-fade-in">
      {/* Pulsing indicator */}
      <div className="relative flex items-center justify-center w-20 h-20">
        <span className="absolute inset-0 rounded-full bg-accent/10 animate-pulse-slow" />
        <span
          className="absolute inset-2 rounded-full bg-accent/5 animate-pulse-slow"
          style={{ animationDelay: "0.5s" }}
        />
        <span className="w-2.5 h-2.5 rounded-full bg-accent-glow/70" />
      </div>

      {/* Phase text */}
      <p className="font-heading text-xl-fluid text-text-primary/60 italic transition-opacity duration-500">
        {messages[msgIndex]}
      </p>

      {/* Stats */}
      <div className="flex items-center gap-6">
        <span className="label-caps">
          layer {currentLayer}
        </span>
        <span className="w-px h-3 bg-subtle" />
        <span className="label-caps tabular-nums">
          {formatElapsed(elapsedMs)}
        </span>
      </div>
    </div>
  );
}
