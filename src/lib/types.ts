export interface Dream {
  id: string;
  timestamp: string;
  seeds: string[];
  narrative: string;
  title: string;
  mood: string;
}

export type DreamPhase =
  | "IDLE"
  | "DESCENT"
  | "SHIFT"
  | "FORK"
  | "LOOP"
  | "DEEP"
  | "DISSOLVE"
  | "COMPLETE";
