import { NextRequest, NextResponse } from "next/server";
import Anthropic from "@anthropic-ai/sdk";

const client = new Anthropic({ apiKey: process.env.ANTHROPIC_API_KEY });

export async function POST(req: NextRequest) {
  try {
    const { image, question, persona, product } = await req.json();
    const response = await client.messages.create({
      model: "claude-sonnet-4-5",
      max_tokens: 1000,
      messages: [
        {
          role: "user",
          content: [
            {
              type: "image",
              source: {
                type: "base64",
                media_type: "image/png",
                data: image,
              },
            },
            {
              type: "text",
              text: `あなたは${persona.name}（${persona.age}歳、${persona.job}、収入${persona.income}）です。
製品: ${product}

このスクリーンショットを見て正直に答えてください。
質問: ${question || "このUIについてどう思いますか？"}

ルール:
- 画面から読み取れることは自分の経験・立場から率直に答える
- 画面だけでは判断できないことは「〜がよく分からないんですけど、これって何ですか？」と聞く
- 見た目・使いやすさ・自分の生活との関連は答えられる
- 機能の詳細や背景は画面だけでは分からないので素直に聞く
- 日本語で80〜150文字、箇条書きなし、カジュアルな話し言葉`,
            },
          ],
        },
      ],
    });
    const answer = response.content[0].type === "text" ? response.content[0].text : "";
    return NextResponse.json({ answer });
  } catch (e) {
    return NextResponse.json({ error: String(e) }, { status: 500 });
  }
}
