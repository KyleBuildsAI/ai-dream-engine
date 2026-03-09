import { generateSeeds } from "@/lib/seeds";
import { buildDreamPrompt } from "@/lib/dreamPrompt";

const MODEL = "claude-opus-4-20250514";

export async function POST() {
  const seeds = generateSeeds(3);
  const prompt = buildDreamPrompt(seeds);

  const response = await fetch("https://api.anthropic.com/v1/messages", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      "x-api-key": process.env.ANTHROPIC_API_KEY!,
      "anthropic-version": "2023-06-01",
    },
    body: JSON.stringify({
      model: MODEL,
      max_tokens: 16000,
      stream: true,
      thinking: {
        type: "enabled",
        budget_tokens: 10000,
      },
      messages: [{ role: "user", content: prompt }],
    }),
  });

  if (!response.ok || !response.body) {
    const err = await response.text();
    console.error("Anthropic API error:", err);
    return new Response(
      JSON.stringify({ type: "error", data: "Dream generation failed" }) + "\n",
      { status: 500, headers: { "Content-Type": "application/x-ndjson" } }
    );
  }

  const encoder = new TextEncoder();
  const decoder = new TextDecoder();

  const stream = new ReadableStream({
    async start(controller) {
      const send = (obj: Record<string, unknown>) => {
        controller.enqueue(encoder.encode(JSON.stringify(obj) + "\n"));
      };

      send({ type: "seeds", data: seeds });

      const reader = response.body!.getReader();
      let buffer = "";
      let currentBlockType: string | null = null;

      try {
        while (true) {
          const { done, value } = await reader.read();
          if (done) break;

          buffer += decoder.decode(value, { stream: true });
          const lines = buffer.split("\n");
          buffer = lines.pop() || "";

          for (const line of lines) {
            if (!line.startsWith("data: ")) continue;
            const data = line.slice(6).trim();
            if (data === "[DONE]") continue;

            let event;
            try {
              event = JSON.parse(data);
            } catch {
              continue;
            }

            if (event.type === "content_block_start") {
              currentBlockType = event.content_block?.type || null;
              if (currentBlockType === "thinking") {
                send({ type: "thinking_start" });
              }
            } else if (event.type === "content_block_delta") {
              if (event.delta?.type === "thinking_delta" && event.delta.thinking) {
                send({ type: "thinking", data: event.delta.thinking });
              } else if (event.delta?.type === "text_delta" && event.delta.text) {
                send({ type: "text", data: event.delta.text });
              }
            } else if (event.type === "content_block_stop") {
              if (currentBlockType === "thinking") {
                send({ type: "thinking_end" });
              }
              currentBlockType = null;
            } else if (event.type === "message_stop") {
              send({ type: "done" });
            }
          }
        }
      } catch (error) {
        const msg = error instanceof Error ? error.message : "Stream failed";
        send({ type: "error", data: msg });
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
