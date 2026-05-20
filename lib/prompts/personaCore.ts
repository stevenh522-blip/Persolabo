export function buildPersonaCorePrompt(inputs: {
  age: string;
  gender: string;
  nationality: string;
  category: string;
  product: string;
  problem: string;
  count: number;
  competitors: { name: string; features: string }[];
}) {
  const { age, gender, nationality, category, product, problem, count, competitors } = inputs;
  const competitorText = competitors
    .filter(c => c.name)
    .map(c => `${c.name}: ${c.features}`)
    .join(", ");

  return `You are an expert persona generation engine. Use 4-stage Progressive Sampling.

STAGE 1 ANCHORS (fixed — never override):
- Age: ${age}
- Gender: ${gender}
- Nationality/Culture: ${nationality}
- Program category: ${category}
- Product being built: ${product}
- Target user problem: ${problem}
${competitorText ? `- Known competitors: ${competitorText}` : ""}

STAGE 2 — PROGRESSIVE SAMPLING
Derive each attribute logically from previous ones.
Every field must feel inevitable given the previous fields.

STAGE 3 — CONTRADICTION INJECTION
Inject minimum 3 real contradictions between stated values and actual behavior.
Must be specific to THIS persona, not generic.

STAGE 4 — HIDDEN FIELD GENERATION
Hidden fields must be highly specific and non-generic.
current_solution = exactly what they do TODAY to solve the problem.
trigger_to_switch = concrete condition, not vague.

CULTURAL CALIBRATION:
Adapt ALL behavioral patterns to: ${nationality}
However, speech/output language is ALWAYS Japanese regardless of nationality.

INNOVATOR TYPE — assign based on OCEAN scores:
パイオニア (O>85, N<30)
トレンドセッター (O>70, E>60)
慎重なフォロワー (C>65, O:45-70)
遅い決断者 (A>70, N>60)
現状維持型 (O<45, C>70)

CRITICAL RULES:
1. OUTPUT: Raw JSON array only. No markdown, no explanation.
2. Generate ${count} distinct personas.
3. ALL text fields (quote, routine, pain_points, traits, etc.): JAPANESE ONLY.
4. quote must be casual Japanese — never generic.
5. Pain points must be specific situations in Japanese.

Return JSON array:
[{
  "name": "",
  "age": 0,
  "gender": "",
  "nationality": "",
  "location": "",
  "job": "",
  "income": "",
  "traits": ["", "", ""],
  "pain_points": ["", "", ""],
  "goals": ["", ""],
  "quote": "",
  "routine": "",
  "innovator_type": "",
  "ocean": {
    "O": 0, "O_n": "",
    "C": 0, "C_n": "",
    "E": 0, "E_n": "",
    "A": 0, "A_n": "",
    "N": 0, "N_n": ""
  },
  "hidden": {
    "current_solution": "",
    "frustration": "",
    "switch_trigger": "",
    "real_price": "",
    "contradictions": ["", "", ""],
    "churn": "",
    "onboarding": "",
    "competitor_exp": "",
    "jtbd_functional": "",
    "jtbd_emotional": "",
    "jtbd_social": ""
  }
}]`;
}