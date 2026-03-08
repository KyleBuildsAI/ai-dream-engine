export interface Dream {
  id: string;
  timestamp: string;
  seeds: string[];
  narrative: string;
  title: string;
  mood: string;
  dreamDepth: number;
  parentDreamId?: string;
}

export interface DreamRequest {
  customSeeds?: string[];
  seedCount?: number;
  parentDream?: Dream;
}

export interface DreamResponse {
  dream: Dream;
}
