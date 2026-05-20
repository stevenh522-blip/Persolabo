export type InnovatorType =
  | "パイオニア"
  | "トレンドセッター"
  | "慎重なフォロワー"
  | "遅い決断者"
  | "現状維持型";

export interface InnovatorTypeInfo {
  type: InnovatorType;
  emoji: string;
  description: string;
  tagColor: string;
}

export const INNOVATOR_TYPE_MAP: Record<InnovatorType, InnovatorTypeInfo> = {
  パイオニア: {
    type: "パイオニア",
    emoji: "🚀",
    description: "最初に試すタイプ",
    tagColor: "purple",
  },
  トレンドセッター: {
    type: "トレンドセッター",
    emoji: "⚡",
    description: "良いと確認したらすぐ使う",
    tagColor: "green",
  },
  慎重なフォロワー: {
    type: "慎重なフォロワー",
    emoji: "🤔",
    description: "周りが使い始めたら追う",
    tagColor: "amber",
  },
  遅い決断者: {
    type: "遅い決断者",
    emoji: "🐢",
    description: "多数派になってから導入",
    tagColor: "amber",
  },
  現状維持型: {
    type: "現状維持型",
    emoji: "🏰",
    description: "よほどのことがない限り変えない",
    tagColor: "gray",
  },
};

export function getInnovatorTypeInfo(type: string): InnovatorTypeInfo {
  return (
    INNOVATOR_TYPE_MAP[type as InnovatorType] || {
      type: "慎重なフォロワー",
      emoji: "🤔",
      description: "周りが使い始めたら追う",
      tagColor: "amber",
    }
  );
}

export function oceanToInnovatorType(ocean: {
  O: number;
  C: number;
  E: number;
  A: number;
  N: number;
}): InnovatorType {
  if (ocean.O > 85 && ocean.N < 30) return "パイオニア";
  if (ocean.O > 70 && ocean.E > 60) return "トレンドセッター";
  if (ocean.O < 45 && ocean.C > 70) return "現状維持型";
  if (ocean.A > 70 && ocean.N > 60) return "遅い決断者";
  return "慎重なフォロワー";
}