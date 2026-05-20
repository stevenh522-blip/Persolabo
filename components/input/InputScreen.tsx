"use client";
import { usePersonaStore } from "@/store/personaStore";

export default function InputScreen() {
  const { inputs, setInputs, setCompetitor, addCompetitor, setScreen, setPersonas, setGenStatus, setError, clearHistories, setCheckedPersonas } = usePersonaStore();

  const generate = async () => {
    const { age, gender, nationality, category, product, problem } = inputs;
    if (!age || !gender || !nationality || !category || !product || !problem) {
      setError("必須項目をすべて入力してください");
      return;
    }
    setError("");
    setScreen("generating");
    const statuses = ["ターゲットユーザー分析中...", "ペルソナ生成中...", "OCEAN性格計算中...", "隠しフィールド生成中...", "完成中..."];
    let si = 0;
    setGenStatus(statuses[0]);
    const timer = setInterval(() => { si = (si + 1) % statuses.length; setGenStatus(statuses[si]); }, 1000);
    try {
      const res = await fetch("/api/generate-core", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(inputs) });
      const data = await res.json();
      if (data.error) throw new Error(data.error);
      const personas = Array.isArray(data.personas) ? data.personas : [data.personas];
      setPersonas(personas);
      clearHistories();
      setCheckedPersonas(personas.map((_: unknown, i: number) => i));
      clearInterval(timer);
      setScreen("persona");
      // 2단계 백그라운드 생성
      personas.forEach(async (p: unknown, i: number) => {
        try {
          const r = await fetch("/api/generate-detail", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ persona: p }) });
          const d = await r.json();
          if (d.detail) usePersonaStore.getState().updatePersona(i, { detail: d.detail });
        } catch {}
      });
    } catch (e) {
      clearInterval(timer);
      setError(String(e));
      setScreen("input");
    }
  };

  return (
    <div style={{ minHeight: "100vh", background: "#080810", color: "#e8e6f0", fontFamily: "sans-serif" }}>
      <div style={{ maxWidth: 720, margin: "0 auto", padding: "32px 20px" }}>
        <div style={{ marginBottom: 32 }}>
          <h1 style={{ fontSize: 28, fontWeight: 800, letterSpacing: -1 }}>PersoLabo<span style={{ color: "#6c63ff" }}>.</span></h1>
          <p style={{ fontSize: 12, color: "#605e80", marginTop: 4 }}>// コードを書く前に、ペルソナに聞いてみよう</p>
        </div>
        {usePersonaStore.getState().error && (
          <div style={{ background: "rgba(255,101,132,0.1)", border: "1px solid rgba(255,101,132,0.3)", borderRadius: 8, padding: "10px 14px", marginBottom: 16, fontSize: 12, color: "#ff6584" }}>
            {usePersonaStore.getState().error}
          </div>
        )}
        <div style={{ background: "#13131a", border: "1px solid #1e1e2a", borderRadius: 14, padding: 24, marginBottom: 16 }}>
          <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr 1fr", gap: 12, marginBottom: 14 }}>
            <div>
              <label style={{ display: "block", fontSize: 10, color: "#5a5870", textTransform: "uppercase", letterSpacing: 1, marginBottom: 6 }}>年齢層 <span style={{ color: "#ff6584" }}>*</span></label>
              <select value={inputs.age} onChange={e => setInputs({ age: e.target.value })} style={{ width: "100%", padding: "9px 12px", background: "#1a1a24", border: "1px solid #2e2e38", borderRadius: 8, color: "#e8e6f0", fontSize: 13 }}>
                <option value="">選択</option>
                {["10代","20代前半","20代後半","30代前半","30代後半","40代","50代以上"].map(v => <option key={v}>{v}</option>)}
              </select>
            </div>
            <div>
              <label style={{ display: "block", fontSize: 10, color: "#5a5870", textTransform: "uppercase", letterSpacing: 1, marginBottom: 6 }}>性別 <span style={{ color: "#ff6584" }}>*</span></label>
              <select value={inputs.gender} onChange={e => setInputs({ gender: e.target.value })} style={{ width: "100%", padding: "9px 12px", background: "#1a1a24", border: "1px solid #2e2e38", borderRadius: 8, color: "#e8e6f0", fontSize: 13 }}>
                <option value="">選択</option>
                {["男性","女性","その他"].map(v => <option key={v}>{v}</option>)}
              </select>
            </div>
            <div>
              <label style={{ display: "block", fontSize: 10, color: "#5a5870", textTransform: "uppercase", letterSpacing: 1, marginBottom: 6 }}>生成数</label>
              <select value={inputs.count} onChange={e => setInputs({ count: parseInt(e.target.value) })} style={{ width: "100%", padding: "9px 12px", background: "#1a1a24", border: "1px solid #2e2e38", borderRadius: 8, color: "#e8e6f0", fontSize: 13 }}>
                {[1,2,3].map(n => <option key={n} value={n}>{n}人</option>)}
              </select>
            </div>
          </div>
          <div style={{ marginBottom: 14 }}>
            <label style={{ display: "block", fontSize: 10, color: "#5a5870", textTransform: "uppercase", letterSpacing: 1, marginBottom: 6 }}>国籍・文化的背景 <span style={{ color: "#ff6584" }}>*</span></label>
            <input value={inputs.nationality} onChange={e => setInputs({ nationality: e.target.value })} placeholder="例: 日本人、在日韓国人、東京在住のアメリカ人..." style={{ width: "100%", padding: "9px 12px", background: "#1a1a24", border: "1px solid #2e2e38", borderRadius: 8, color: "#e8e6f0", fontSize: 13 }} />
          </div>
          <div style={{ marginBottom: 14 }}>
            <label style={{ display: "block", fontSize: 10, color: "#5a5870", textTransform: "uppercase", letterSpacing: 1, marginBottom: 6 }}>プログラムカテゴリ <span style={{ color: "#ff6584" }}>*</span></label>
            <select value={inputs.category} onChange={e => setInputs({ category: e.target.value })} style={{ width: "100%", padding: "9px 12px", background: "#1a1a24", border: "1px solid #2e2e38", borderRadius: 8, color: "#e8e6f0", fontSize: 13 }}>
              <option value="">選択</option>
              {["Webサービス","モバイルアプリ","SaaS","ゲーム","CLIツール","AIサービス","Chromeエクステンション","デスクトップアプリ","その他"].map(v => <option key={v}>{v}</option>)}
            </select>
          </div>
          <div style={{ marginBottom: 14 }}>
            <label style={{ display: "block", fontSize: 10, color: "#5a5870", textTransform: "uppercase", letterSpacing: 1, marginBottom: 6 }}>どんなプログラムを作っていますか？ <span style={{ color: "#ff6584" }}>*</span></label>
            <textarea value={inputs.product} onChange={e => setInputs({ product: e.target.value })} placeholder="例: 個人開発者がAIペルソナにインタビューしてアイデアを検証するサービス//&#10;&#10;具体的に書くほど、より正確なペルソナが生成されます！" style={{ width: "100%", padding: "9px 12px", background: "#1a1a24", border: "1px solid #2e2e38", borderRadius: 8, color: "#e8e6f0", fontSize: 13, resize: "vertical", minHeight: 80 }} />
          </div>
          <div style={{ marginBottom: 20 }}>
            <label style={{ display: "block", fontSize: 10, color: "#5a5870", textTransform: "uppercase", letterSpacing: 1, marginBottom: 6 }}>ターゲットユーザーが抱えている問題は？ <span style={{ color: "#ff6584" }}>*</span></label>
            <textarea value={inputs.problem} onChange={e => setInputs({ problem: e.target.value })} placeholder="例: アイデアが良いか聞ける人が周りにいない//&#10;&#10;実際に困っていることをリアルに書いてください！ 職業・年収・利用シーンも書くと、よりリアルなペルソナが生成されます！" style={{ width: "100%", padding: "9px 12px", background: "#1a1a24", border: "1px solid #2e2e38", borderRadius: 8, color: "#e8e6f0", fontSize: 13, resize: "vertical", minHeight: 80 }} />
          </div>
          <button onClick={generate} style={{ width: "100%", padding: 12, background: "#6c63ff", border: "none", borderRadius: 8, color: "#fff", fontSize: 14, fontWeight: 600, cursor: "pointer" }}>
            ペルソナを生成する →
          </button>
        </div>
        <div style={{ background: "#13131a", border: "1px solid #1e1e2a", borderRadius: 14, padding: 20 }}>
          <div style={{ fontSize: 12, fontWeight: 600, color: "#9896a8", marginBottom: 12 }}>競合サービス（任意）</div>
          {inputs.competitors.map((c, i) => (
            <div key={i} style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 10, marginBottom: 8 }}>
              <input value={c.name} onChange={e => setCompetitor(i, "name", e.target.value)} placeholder="サービス名" style={{ padding: "8px 12px", background: "#1a1a24", border: "1px solid #2e2e38", borderRadius: 8, color: "#e8e6f0", fontSize: 13 }} />
              <input value={c.features} onChange={e => setCompetitor(i, "features", e.target.value)} placeholder="主な特徴" style={{ padding: "8px 12px", background: "#1a1a24", border: "1px solid #2e2e38", borderRadius: 8, color: "#e8e6f0", fontSize: 13 }} />
            </div>
          ))}
          <button onClick={addCompetitor} style={{ padding: "6px 12px", background: "none", border: "1px solid #2e2e38", borderRadius: 6, color: "#9896a8", fontSize: 12, cursor: "pointer" }}>+ 追加</button>
        </div>
      </div>
    </div>
  );
}
