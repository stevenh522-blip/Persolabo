import { NextRequest, NextResponse } from "next/server";
import OpenAI from "openai";

const openai = new OpenAI({ apiKey: process.env.OPENAI_API_KEY });

export async function POST(req: NextRequest) {
  try {
    const formData = await req.formData();
    const file = formData.get("audio") as File;
    if (!file) return NextResponse.json({ error: "音声ファイルがありません" }, { status: 400 });
    const transcription = await openai.audio.transcriptions.create({
      file,
      model: "whisper-1",
      language: "ja",
    });
    return NextResponse.json({ text: transcription.text });
  } catch (e) {
    return NextResponse.json({ error: String(e) }, { status: 500 });
  }
}
