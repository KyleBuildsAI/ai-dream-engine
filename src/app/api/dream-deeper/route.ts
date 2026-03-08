import { NextResponse } from "next/server";
import { buildDreamPrompt } from "@/lib/dreamPrompt";
import { Dream } from "@/lib/types";
import { randomUUID } from "crypto";

export async function POST(request: Request) {
  try {
    const body: { parentDream: Dream } = await request.json();
    const { parentDream } = body;

    if (!parentDream?.narrative) {
      return NextResponse.json(
        { error: "Parent dream is required" },
        { status: 400 }
      );
    }

    const prompt = buildDreamPrompt([parentDream.narrative], parentDream.dreamDepth + 1);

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
      seeds: parentDream.seeds,
      narrative,
      title: titleMatch?.[1]?.trim() || "Deeper Dream",
      mood: moodMatch?.[1]?.trim() || "unknown",
      dreamDepth: parentDream.dreamDepth + 1,
      parentDreamId: parentDream.id,
    };

    return NextResponse.json({ dream });
  } catch (error) {
    console.error("Dream deeper error:", error);
    return NextResponse.json(
      { error: "Failed to go deeper" },
      { status: 500 }
    );
  }
}
