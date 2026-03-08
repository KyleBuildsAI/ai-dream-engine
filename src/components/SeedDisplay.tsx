"use client";

interface SeedDisplayProps {
  seeds: string[];
  visible: boolean;
  onToggle: () => void;
}

const DRIFT_CLASSES = [
  "animate-drift-1",
  "animate-drift-2",
  "animate-drift-3",
  "animate-float",
  "animate-float-slow",
  "animate-float-slower",
];

export default function SeedDisplay({ seeds, visible, onToggle }: SeedDisplayProps) {
  return (
    <div className="space-y-3">
      <button
        onClick={onToggle}
        className="text-dream-faint text-sm hover:text-dream-muted transition-colors duration-300 flex items-center gap-2"
      >
        <svg
          className={`w-3 h-3 transition-transform duration-300 ${visible ? "rotate-90" : ""}`}
          fill="currentColor"
          viewBox="0 0 20 20"
        >
          <path
            fillRule="evenodd"
            d="M7.293 14.707a1 1 0 010-1.414L10.586 10 7.293 6.707a1 1 0 011.414-1.414l4 4a1 1 0 010 1.414l-4 4a1 1 0 01-1.414 0z"
            clipRule="evenodd"
          />
        </svg>
        dream seeds
      </button>

      {visible && (
        <div className="flex flex-wrap gap-2 animate-fade-in">
          {seeds.map((seed, i) => (
            <span
              key={i}
              className={`seed-pill ${DRIFT_CLASSES[i % DRIFT_CLASSES.length]}`}
              style={{ animationDelay: `${i * 0.2}s` }}
            >
              {seed}
            </span>
          ))}
        </div>
      )}
    </div>
  );
}
