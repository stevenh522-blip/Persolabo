import { NextRequest, NextResponse } from "next/server";
import Anthropic from "@anthropic-ai/sdk";
import { buildInterviewSystemPrompt } from "@/lib/prompts/interview";

const client = new Anthropic({ apiKey: process.env.ANTHROPIC_API_KEY });

export async function POST(req: NextRequest) {
  try {
    const { persona, product, competitors, messages } = await req.json();
    const systemPrompt = buildInterviewSystemPrompt(persona, product, competitors);
    const response = await client.messages.create({
      model: "claude-sonnet-4-5",
      max_tokens: 1000,
      system: systemPrompt,
      messages,
    });
    const answer = response.content[0].type === "text" ? response.content[0].text : "";
    return NextResponse.json({ answer });
  } catch (e) {
    return NextResponse.json({ error: String(e) }, { status: 500 });
  }
}
