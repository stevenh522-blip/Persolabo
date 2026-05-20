"use client";
import { useState } from "react";
import { usePersonaStore } from "@/store/personaStore";
import { getInnovatorTypeInfo } from "@/lib/utils/oceanToType";

export default function PersonaScreen() {
  const { personas, setScreen, showHidden, setShowHidden, editMode, setEditMode, updatePersona } = usePersonaStore();
  const [localOcean, setLocalOcean] = useState<Record<number, Record<string, number>>>({});

  const oceanLabels: Record<string, string> = { O: "開放性", C: "誠実性", E: "外向性", A: "協調性", N: "神経症傾向" };

  return (
    <div style={{ minHeight: "100vh", background: "#080810", color: "#e8e6f0", fontFamily: "sans-serif" }}>
      <div style={{ maxWidth: 800, margin: "0 auto", padding: "32px 20px" }}>
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 24 }}>
          <div>
            <h1 style={{ fontSize: 22, fontWeight: 800 }}>ペルソナ生成完了</h1>
            <p style={{ fontSize: 12, color: "#605e80", marginTop: 4 }}>確認してインタビューを開始してください</p>
          </div>
          <div style={{ display: "flex", gap: 8 }}>
            <button onClick={() => setEditMode(!editMode)} style={{ padding: "8px 16px", background: "#1a1a24", border: "1px solid #2e2e38", borderRadius: 8, color: "#e8e6f0", fontSize: 12, cursor: "pointer" }}>
              {editMode ? "✓ 完了" : "✏️ 編集"}
            </button>
            <button onClick={() => setScreen("interview")} style={{ padding: "8px 16px", background: "#6c63ff", border: "none", borderRadius: 8, color: "#fff", fontSize: 12, fontWeight: 600, cursor: "pointer" }}>
              インタビュー開始 →
            </button>
          </div>
        </div>

        {personas.map((p, pi) => {
          const info = getInnovatorTypeInfo(p.innovator_type);
          const tagColors: Record<string, string> = { purple: "#6c63ff", green: "#43e8b0", amber: "#ffb347", gray: "#9896a8" };
          const tagColor = tagColors[info.tagColor] || "#6c63ff";
          return (
            <div key={pi} style={{ background: "#13131a", border: "1px solid #1e1e2a", borderRadius: 14, padding: 24, marginBottom: 16 }}>
              <div style={{ display: "flex", alignItems: "center", gap: 14, marginBottom: 14 }}>
                <div style={{ width: 48, height: 48, borderRadius: "50%", background: "linear-gradient(135deg, #6c63ff, #a09eff)", display: "flex", alignItems: "center", justifyContent: "center", fontSize: 16, fontWeight: 700, color: "#fff", flexShrink: 0 }}>
                  {p.name?.slice(0, 2)}
                </div>
                <div style={{ flex: 1 }}>
                  <div style={{ fontSize: 18, fontWeight: 700 }}>{p.name}</div>
                  <div style={{ fontSize: 12, color: "#605e80", marginTop: 2 }}>{p.age}歳 · {p.location} · {p.job} · {p.income}</div>
                  <div style={{ marginTop: 6 }}>
                    <span style={{ display: "inline-block", fontSize: 11, padding: "2px 10px", borderRadius: 20, background: `rgba(108,99,255,0.15)`, color: tagColor, border: `1px solid ${tagColor}40`, marginRight: 4 }}>
                      {info.emoji} {p.innovator_type}
                    </span>
                    {p.traits?.map((t: string, i: number) => (
                      <span key={i} style={{ display: "inline-block", fontSize: 11, padding: "2px 10px", borderRadius: 20, background: "rgba(108,99,255,0.1)", color: "#a09eff", border: "1px solid rgba(108,99,255,0.2)", marginRight: 4 }}>{t}</span>
                    ))}
                  </div>
                </div>
              </div>

              <div style={{ fontSize: 12, color: "#9896a8", fontStyle: "italic", borderLeft: "2px solid #6c63ff", paddingLeft: 12, marginBottom: 16, lineHeight: 1.7 }}>
                "{p.quote}"
              </div>

              <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 16, marginBottom: 16 }}>
                <div>
                  <div style={{ fontSize: 10, color: "#5a5870", textTransform: "uppercase", letterSpacing: 1, marginBottom: 8 }}>ペインポイント</div>
                  {p.pain_points?.map((pp: string, i: number) => (
                    <div key={i} style={{ fontSize: 12, color: "#9896a8", margin: "4px 0", paddingLeft: 10, borderLeft: "2px solid #2e2e38" }}>· {pp}</div>
                  ))}
                </div>
                <div>
                  <div style={{ fontSize: 10, color: "#5a5870", textTransform: "uppercase", letterSpacing: 1, marginBottom: 8 }}>目標</div>
                  {p.goals?.map((g: string, i: number) => (
                    <div key={i} style={{ fontSize: 12, color: "#9896a8", margin: "4px 0", paddingLeft: 10, borderLeft: "2px solid #2e2e38" }}>· {g}</div>
                  ))}
                </div>
              </div>

              <div style={{ marginBottom: 16 }}>
                <div style={{ fontSize: 10, color: "#5a5870", textTransform: "uppercase", letterSpacing: 1, marginBottom: 10 }}>
                  OCEAN {editMode && <span style={{ color: "#6c63ff", textTransform: "none", letterSpacing: 0 }}>— スライダーで調整</span>}
                </div>
                <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 10 }}>
                  {["O","C","E","A","N"].map(k => {
                    const val = (localOcean[pi]?.[k] ?? p.ocean?.[k as keyof typeof p.ocean]) as number || 50;
                    return (
                      <div key={k}>
                        <div style={{ display: "flex", justifyContent: "space-between", fontSize: 12, color: "#9896a8", marginBottom: 3 }}>
                          <span>{oceanLabels[k]}</span>
                          <span style={{ color: "#6c63ff" }}>{val}</span>
                        </div>
                        {editMode ? (
                          <input type="range" min={0} max={100} value={val}
                            onChange={e => {
                              const newVal = parseInt(e.target.value);
                              setLocalOcean(prev => ({ ...prev, [pi]: { ...prev[pi], [k]: newVal } }));
                              updatePersona(pi, { ocean: { ...p.ocean, [k]: newVal } });
                            }}
                            style={{ width: "100%", accentColor: "#6c63ff" }}
                          />
                        ) : (
                          <div style={{ height: 3, background: "#1e1e2a", borderRadius: 2 }}>
                            <div style={{ height: 3, width: `${val}%`, background: "linear-gradient(90deg, #6c63ff, #a09eff)", borderRadius: 2 }} />
                          </div>
                        )}
                        <div style={{ fontSize: 10, color: "#5a5870", marginTop: 2 }}>{p.ocean?.[`${k}_n` as keyof typeof p.ocean]}</div>
                      </div>
                    );
                  })}
                </div>
              </div>

              <div style={{ marginBottom: 8 }}>
                <div style={{ fontSize: 10, color: "#5a5870", textTransform: "uppercase", letterSpacing: 1, marginBottom: 8 }}>日常ルーティン</div>
                <div style={{ fontSize: 11, color: "#605e80", lineHeight: 1.8 }}>{p.routine}</div>
              </div>

              <button onClick={() => setShowHidden(showHidden === pi ? null : pi)}
                style={{ fontSize: 12, color: "#6c63ff", background: "none", border: "none", cursor: "pointer", padding: "4px 0" }}>
                {showHidden === pi ? "🔓 隠しフィールドを閉じる" : "🔒 隠しフィールドを見る"}
              </button>

              {showHidden === pi && (
                <div style={{ marginTop: 10 }}>
                  {[
                    ["現在の解決方法", p.hidden?.current_solution],
                    ["不満", p.hidden?.frustration],
                    ["乗り換え条件", p.hidden?.switch_trigger],
                    ["実際の価格上限", p.hidden?.real_price],
                    ["解約シナリオ", p.hidden?.churn],
                    ["オンボーディング抵抗", p.hidden?.onboarding],
                    ["JTBD機能的", p.hidden?.jtbd_functional],
                    ["JTBD感情的", p.hidden?.jtbd_emotional],
                    ["JTBD社会的", p.hidden?.jtbd_social],
                  ].map(([label, value]) => value && (
                    <div key={label as string} style={{ background: "rgba(108,99,255,0.06)", borderLeft: "2px solid #6c63ff", borderRadius: "0 6px 6px 0", padding: "8px 12px", marginBottom: 6 }}>
                      <div style={{ fontSize: 10, color: "#5a5870", textTransform: "uppercase", letterSpacing: 0.8, marginBottom: 3 }}>{label}</div>
                      <div style={{ fontSize: 12, color: "#9896a8" }}>{value}</div>
                    </div>
                  ))}
                  <div style={{ background: "rgba(108,99,255,0.06)", borderLeft: "2px solid #6c63ff", borderRadius: "0 6px 6px 0", padding: "8px 12px" }}>
                    <div style={{ fontSize: 10, color: "#5a5870", textTransform: "uppercase", letterSpacing: 0.8, marginBottom: 3 }}>矛盾点</div>
                    {p.hidden?.contradictions?.map((c: string, i: number) => (
                      <div key={i} style={{ fontSize: 12, color: "#9896a8", margin: "2px 0" }}>· {c}</div>
                    ))}
                  </div>
                </div>
              )}
            </div>
          );
        })}
        <button onClick={() => usePersonaStore.getState().reset()} style={{ width: "100%", padding: 10, background: "none", border: "1px solid #2e2e38", borderRadius: 8, color: "#605e80", fontSize: 12, cursor: "pointer", marginTop: 8 }}>
          やり直す
        </button>
      </div>
    </div>
  );
}
