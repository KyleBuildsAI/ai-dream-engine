import { generateSeeds } from "@/lib/seeds";
import {
  buildInitialDreamPrompt,
  buildContinuationPrompt,
  buildFinalPrompt,
} from "@/lib/dreamPrompt";

const MODEL = "claude-opus-4-20250514";
const MIN_DURATION_MS = 3 * 60 * 1000;
const MAX_DURATION_MS = 5 * 60 * 1000;
const MAX_LAYERS = 8;
const MIN_LAYERS = 4;

async function callClaude(prompt: string): Promise<string> {
  const response = await fetch("https://api.anthropic.com/v1/messages", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      "x-api-key": process.env.ANTHROPIC_API_KEY!,
      "anthropic-version": "2023-06-01",
    },
    body: JSON.stringify({
      model: MODEL,
      max_tokens: 4096,
      messages: [{ role: "user", content: prompt }],
    }),
  });

  if (!response.ok) {
    const err = await response.text();
    throw new Error(`Anthropic API error: ${err}`);
  }

  const data = await response.json();
  return data.content
    .filter((c: { type: string }) => c.type === "text")
    .map((c: { type: string; text: string }) => c.text)
    .join("\n")
    .trim();
}

function sendEvent(
  controller: ReadableStreamDefaultController,
  event: { type: string; data: string; layer?: number }
) {
  const line = JSON.stringify(event) + "\n";
  controller.enqueue(new TextEncoder().encode(line));
}

export async function POST(request: Request) {
  const body = await request.json().catch(() => ({}));
  const seedCount = body.seedCount || 5;
  const seeds = generateSeeds(seedCount);

  const stream = new ReadableStream({
    async start(controller) {
      const startTime = Date.now();
      const layers: string[] = [];

      try {
        sendEvent(controller, {
          type: "meta",
          data: JSON.stringify({ seeds, startTime }),
        });

        // Layer 1: Initial dream
        sendEvent(controller, { type: "layer_start", data: "descending", layer: 1 });
        const initialPrompt = buildInitialDreamPrompt(seeds);
        const layer1 = await callClaude(initialPrompt);
        layers.push(layer1);
        sendEvent(controller, { type: "text", data: layer1, layer: 1 });
        sendEvent(controller, { type: "layer_end", data: "", layer: 1 });

        // Continuation layers: keep going until we hit time/layer limits
        let layerNum = 2;
        while (true) {
          const elapsed = Date.now() - startTime;
          const hitMinTime = elapsed >= MIN_DURATION_MS;
          const hitMaxTime = elapsed >= MAX_DURATION_MS;
          const hitMaxLayers = layerNum > MAX_LAYERS;
          const hitMinLayers = layerNum > MIN_LAYERS;

          if (hitMaxTime || hitMaxLayers) break;
          if (hitMinTime && hitMinLayers) break;

          sendEvent(controller, {
            type: "layer_start",
            data: "falling deeper",
            layer: layerNum,
          });

          const contPrompt = buildContinuationPrompt(layers, seeds);
          const layerText = await callClaude(contPrompt);
          layers.push(layerText);
          sendEvent(controller, { type: "text", data: layerText, layer: layerNum });
          sendEvent(controller, { type: "layer_end", data: "", layer: layerNum });
          layerNum++;
        }

        // Final layer
        sendEvent(controller, {
          type: "layer_start",
          data: "final descent",
          layer: layerNum,
        });
        const finalPrompt = buildFinalPrompt(layers);
        const finalText = await callClaude(finalPrompt);

        const titleMatch = finalText.match(/TITLE:\s*(.+)/);
        const moodMatch = finalText.match(/MOOD:\s*(.+)/);
        const finalNarrative = finalText
          .replace(/TITLE:\s*.+/, "")
          .replace(/MOOD:\s*.+/, "")
          .trim();

        layers.push(finalNarrative);
        sendEvent(controller, { type: "text", data: finalNarrative, layer: layerNum });
        sendEvent(controller, { type: "layer_end", data: "", layer: layerNum });

        const durationMs = Date.now() - startTime;

        sendEvent(controller, {
          type: "done",
          data: JSON.stringify({
            title: titleMatch?.[1]?.trim() || "Untitled Dream",
            mood: moodMatch?.[1]?.trim() || "unknown",
            durationMs,
            layerCount: layers.length,
            seeds,
          }),
        });
      } catch (error) {
        const message = error instanceof Error ? error.message : "Dream collapsed";
        sendEvent(controller, { type: "error", data: message });
      } finally {
        controller.close();
      }
    },
  });

  return new Response(stream, {
    headers: {
      "Content-Type": "application/x-ndjson",
      "Cache-Control": "no-cache",
      Connection: "keep-alive",
    },
  });
}
