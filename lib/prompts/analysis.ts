export function buildAnalysisPrompt(
  product: string,
  problem: string,
  personas: {
    name: string;
    age: number;
    job: string;
    innovator_type: string;
  }[],
  histories: Record<number, { role: string; content: string }[]>
) {
  const interviewData = personas
    .map((p, i) => {
      const history = histories[i] || [];
      if (history.length === 0) return null;
      return `=== ${p.name} (${p.age}歳、${p.job}、${p.innovator_type}) ===
${history.map(m => `${m.role === "user" ? "開発者" : p.name}: ${m.content}`).join("\n")}`;
    })
    .filter(Boolean)
    .join("\n\n");

  return `あなたはシニアUXリサーチャーです。インタビュー記録を分析し、鋭く実用的なインサイトを提供してください。

製品: ${product}
対象問題: ${problem}

インタビュー記録:
${interviewData}

以下の形式で日本語で分析してください:

【主な懸念事項 TOP3】
1. 
2. 
3. 

【ポジティブな反応 TOP3】
1. 
2. 
3. 

【乗り換え条件（共通パターン）】


【価格感度インサイト】


【予想外の発見】


【機能優先度サジェスト】


【次に聞くべき質問 3つ】
1. 
2. 
3. 

【Go / No-Go 判定と理由】
`;
}