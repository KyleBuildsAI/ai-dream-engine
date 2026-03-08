import { NextResponse } from "next/server";
import { generateSeeds } from "@/lib/seeds";
import { buildDreamPrompt } from "@/lib/dreamPrompt";
import { Dream, DreamRequest } from "@/lib/types";
import { randomUUID } from "crypto";

export async function POST(request: Request) {
  try {
    const body: DreamRequest = await request.json();
    const seeds = body.customSeeds || generateSeeds(body.seedCount || 5);
    const prompt = buildDreamPrompt(seeds, 0);

    const response = await fetch("https://api.anthropic.com/v1/messages", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "x-api-key": process.env.ANTHROPIC_API_KEY!,
        "anthropic-version": "2023-06-01",
      },
      body: JSON.stringify({
        model: "claude-sonnet-4-20250514",
        max_tokens: 2000,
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
      .join("\n");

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
      dreamDepth: 0,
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
