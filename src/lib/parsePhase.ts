import { DreamPhase } from "./types";

const PHASE_PATTERN = /---\s*(DESCENT|SHIFT|FORK|LOOP|DEEP|DISSOLVE)\s*---/g;

export function parsePhase(thinkingText: string): DreamPhase {
  if (!thinkingText) return "IDLE";

  let lastPhase: DreamPhase = "IDLE";
  let match;

  while ((match = PHASE_PATTERN.exec(thinkingText)) !== null) {
    lastPhase = match[1] as DreamPhase;
  }

  PHASE_PATTERN.lastIndex = 0;

  return lastPhase;
}
