import { NextResponse } from "next/server";
import { generateSeeds } from "@/lib/seeds";
import { buildDreamPrompt } from "@/lib/dreamPrompt";
import { Dream } from "@/lib/types";
import { randomUUID } from "crypto";

const MODEL = "claude-opus-4-20250514";

export async function POST() {
  try {
    const seeds = generateSeeds(5);
    const prompt = buildDreamPrompt(seeds);

    const response = await fetch("https://api.anthropic.com/v1/messages", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "x-api-key": process.env.ANTHROPIC_API_KEY!,
        "anthropic-version": "2025-04-14",
      },
      body: JSON.stringify({
        model: MODEL,
        max_tokens: 16000,
        thinking: {
          type: "enabled",
          budget_tokens: 10000,
        },
        messages: [{ role: "user", content: prompt }],
      }),
    });

    if (!response.ok) {
      const err = await response.text();
      console.error("Anthropic API error:", err);
      return NextResponse.json(
        { error: "Dream generation failed" },
        { status: 500 }
      );
    }

    const data = await response.json();
    const rawText = data.content
      .filter((c: { type: string }) => c.type === "text")
      .map((c: { type: string; text: string }) => c.text)
      .join("\n")
      .trim();

    const titleMatch = rawText.match(/TITLE:\s*(.+)/);
    const moodMatch = rawText.match(/MOOD:\s*(.+)/);

    const narrative = rawText
      .replace(/TITLE:\s*.+/, "")
      .replace(/MOOD:\s*.+/, "")
      .trim();

    const dream: Dream = {
      id: randomUUID(),
      timestamp: new Date().toISOString(),
      seeds,
      narrative,
      title: titleMatch?.[1]?.trim() || "Untitled Dream",
      mood: moodMatch?.[1]?.trim() || "unknown",
    };

    return NextResponse.json({ dream });
  } catch (error) {
    console.error("Dream error:", error);
    return NextResponse.json(
      { error: "Failed to dream" },
      { status: 500 }
    );
  }
}
