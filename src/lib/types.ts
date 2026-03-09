export interface Dream {
  id: string;
  timestamp: string;
  seeds: string[];
  narrative: string;
  layers: string[];
  title: string;
  mood: string;
  durationMs: number;
  layerCount: number;
}

export interface StreamEvent {
  type: "layer_start" | "text" | "layer_end" | "meta" | "done" | "error";
  data: string;
  layer?: number;
}
