import { NextRequest, NextResponse } from "next/server";
import Anthropic from "@anthropic-ai/sdk";
import { buildPersonaDetailPrompt } from "@/lib/prompts/personaDetail";
import { extractJSON } from "@/lib/utils/extractJSON";

const client = new Anthropic({ apiKey: process.env.ANTHROPIC_API_KEY });

export async function POST(req: NextRequest) {
  try {
    const { persona } = await req.json();
    const prompt = buildPersonaDetailPrompt(persona);
    const response = await client.messages.create({
      model: "claude-sonnet-4-5",
      max_tokens: 4000,
      messages: [{ role: "user", content: prompt }],
    });
    const raw = response.content[0].type === "text" ? response.content[0].text : "";
    const detail = extractJSON(raw);
    return NextResponse.json({ detail });
  } catch (e) {
    return NextResponse.json({ error: String(e) }, { status: 500 });
  }
}
