"use client";

import { useState, useEffect } from "react";

const LOADING_MESSAGES = [
  "closing eyes\u2026",
  "letting go\u2026",
  "falling\u2026",
  "shapes forming\u2026",
  "colors shifting\u2026",
  "voices fading in\u2026",
  "dreaming\u2026",
];

export default function LoadingDream() {
  const [messageIndex, setMessageIndex] = useState(0);

  useEffect(() => {
    const interval = setInterval(() => {
      setMessageIndex((prev) =>
        prev < LOADING_MESSAGES.length - 1 ? prev + 1 : prev
      );
    }, 2000);
    return () => clearInterval(interval);
  }, []);

  return (
    <div className="flex flex-col items-center justify-center min-h-[400px] gap-8">
      <div className="relative w-48 h-48">
        <div className="absolute inset-0 rounded-full bg-dream-purple/10 animate-breathe" />
        <div
          className="absolute inset-4 rounded-full bg-dream-purple/5 animate-breathe"
          style={{ animationDelay: "0.5s" }}
        />
        <div
          className="absolute inset-8 rounded-full bg-dream-teal/5 animate-breathe"
          style={{ animationDelay: "1s" }}
        />
        <div className="absolute inset-0 flex items-center justify-center">
          <div className="w-3 h-3 rounded-full bg-dream-purple/60 animate-breathe" />
        </div>

        {[...Array(6)].map((_, i) => (
          <div
            key={i}
            className="absolute w-1.5 h-1.5 rounded-full bg-dream-purple/30"
            style={{
              top: `${50 + 40 * Math.sin((i * Math.PI * 2) / 6)}%`,
              left: `${50 + 40 * Math.cos((i * Math.PI * 2) / 6)}%`,
              animation: `float ${6 + i}s ease-in-out infinite`,
              animationDelay: `${i * 0.3}s`,
            }}
          />
        ))}
      </div>

      <p className="text-dream-muted font-dream text-xl italic animate-fade-in">
        {LOADING_MESSAGES[messageIndex]}
      </p>
    </div>
  );
}
