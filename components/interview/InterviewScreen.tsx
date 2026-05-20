"use client";
import { useState, useRef, useEffect } from "react";
import { usePersonaStore } from "@/store/personaStore";

export default function InterviewScreen() {
  const { personas, currentIdx, setCurrentIdx, histories, addMessage, viewTab, setViewTab, checkedPersonas, toggleCheckedPersona, analysisText, setAnalysisText, inputs, reset } = usePersonaStore();
  const [singleLoading, setSingleLoading] = useState(false);
  const [allLoading, setAllLoading] = useState(false);
  const [analysisLoading, setAnalysisLoading] = useState(false);
  const [error, setError] = useState("");
  const [isRecording, setIsRecording] = useState(false);
  const [mediaRecorder, setMediaRecorder] = useState<MediaRecorder | null>(null);
  const [pastedImage, setPastedImage] = useState<string | null>(null);
  const chatRef = useRef<HTMLDivElement>(null);
  const allRef = useRef<HTMLDivElement>(null);
  const qRef = useRef<HTMLInputElement>(null);
  const qAllRef = useRef<HTMLInputElement>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [guideStep, setGuideStep] = useState(0);

  useEffect(() => {
    if (chatRef.current) chatRef.current.scrollTop = chatRef.current.scrollHeight;
  }, [histories, currentIdx]);

  const p = personas[currentIdx];
  const competitorStr = inputs.competitors.filter(c => c.name).map(c => `${c.name}: ${c.features}`).join(", ");

  const startVoice = async () => {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      const recorder = new MediaRecorder(stream);
      const chunks: BlobPart[] = [];
      recorder.ondataavailable = (e) => chunks.push(e.data);
      recorder.onstop = async () => {
        const blob = new Blob(chunks, { type: "audio/webm" });
        const formData = new FormData();
        formData.append("audio", blob, "recording.webm");
        const res = await fetch("/api/voice", { method: "POST", body: formData });
        const data = await res.json();
        if (data.text && qRef.current) qRef.current.value = data.text;
        stream.getTracks().forEach(t => t.stop());
      };
      recorder.start();
      setMediaRecorder(recorder);
      setIsRecording(true);
    } catch (e) {
      setError("マイクへのアクセスが拒否されました");
    }
  };

  const stopVoice = () => {
    mediaRecorder?.stop();
    setIsRecording(false);
    setMediaRecorder(null);
  };

  const handleScreenshot = async (file: File) => {
    if (!file || !p) return;
    const reader = new FileReader();
    reader.onload = () => setPastedImage(reader.result as string);
    reader.readAsDataURL(file);
  };

  const askSingle = async () => {
    const q = qRef.current?.value?.trim();
    if ((!q && !pastedImage) || singleLoading || !p) return;
    if (qRef.current) qRef.current.value = "";
    setSingleLoading(true);
    setError("");

    if (pastedImage) {
      const base64 = pastedImage.split(",")[1];
      addMessage(currentIdx, { role: "user", content: q ? `📸 ${q}` : "📸 このスクリーンショットについて教えてください" });
      setPastedImage(null);
      try {
        const res = await fetch("/api/screenshot", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ image: base64, question: q, persona: p, product: inputs.product }),
        });
        const data = await res.json();
        if (data.answer) addMessage(currentIdx, { role: "assistant", content: data.answer });
      } catch (e) { setError(String(e)); }
      setSingleLoading(false);
      return;
    }

    addMessage(currentIdx, { role: "user", content: q! });
    try {
      const res = await fetch("/api/interview", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ persona: p, product: inputs.product, competitors: competitorStr, messages: [...(histories[currentIdx] || []), { role: "user", content: q }] }),
      });
      const data = await res.json();
      if (data.error) throw new Error(data.error);
      addMessage(currentIdx, { role: "assistant", content: data.answer });
    } catch (e) { setError(String(e)); }
    setSingleLoading(false);
  };

  const askAll = async () => {
    const q = qAllRef.current?.value?.trim();
    if (!q || allLoading || checkedPersonas.length === 0) return;
    if (qAllRef.current) qAllRef.current.value = "";
    setAllLoading(true);
    try {
      const results = await Promise.all(
        checkedPersonas.map(async (i) => {
          const persona = personas[i];
          const msgs = [...(histories[i] || []), { role: "user", content: q }];
          addMessage(i, { role: "user", content: q });
          const res = await fetch("/api/interview", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ persona, product: inputs.product, competitors: competitorStr, messages: msgs }),
          });
          const data = await res.json();
          if (data.answer) addMessage(i, { role: "assistant", content: data.answer });
          return { persona, answer: data.answer || "" };
        })
      );
      if (allRef.current) {
        const block = document.createElement("div");
        block.style.marginBottom = "20px";
        block.innerHTML = `
          <div style="background:rgba(108,99,255,0.08);border:1px solid rgba(108,99,255,0.2);border-radius:8px;padding:10px 14px;margin-bottom:12px;font-size:13px;color:#a09eff">💬 ${q}</div>
          <div style="display:grid;gap:10px">
            ${results.map(({ persona, answer }) => `
              <div style="background:#13131a;border:1px solid #1e1e2a;border-radius:12px;padding:16px">
                <div style="font-weight:700;font-size:13px;color:#a09eff;margin-bottom:8px">${persona.name} <span style="font-weight:400;color:#605e80;font-size:11px">${persona.age}歳 · ${persona.job}</span></div>
                <div style="font-size:13px;color:#9896a8;line-height:1.7;white-space:pre-wrap">${answer}</div>
              </div>`).join("")}
          </div>`;
        allRef.current.insertBefore(block, allRef.current.firstChild);
      }
    } catch (e) { setError(String(e)); }
    setAllLoading(false);
  };

  const runAnalysis = async () => {
    const total = Object.values(histories).reduce((s, h) => s + h.length, 0);
    if (total < 4) { setError("最低2〜3回インタビューしてから分析してください"); return; }
    setAnalysisLoading(true);
    try {
      const res = await fetch("/api/analysis", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ product: inputs.product, problem: inputs.problem, personas: personas.map(p => ({ name: p.name, age: p.age, job: p.job, innovator_type: p.innovator_type })), histories }),
      });
      const data = await res.json();
      if (data.error) throw new Error(data.error);
      setAnalysisText(data.analysis);
    } catch (e) { setError(String(e)); }
    setAnalysisLoading(false);
  };

  const guideSteps = [
    { n: 1, title: "現状把握", desc: "今この問題をどう解決しているか聞く", ex: "今、このような問題をどのように解決していますか？" },
    { n: 2, title: "不満を深掘り", desc: "現在の方法の不満を具体的に把握する", ex: "その方法で一番不便なのは何ですか？" },
    { n: 3, title: "アイデア紹介", desc: "ここで初めてサービスを紹介する", ex: "こんなものを作ろうとしていますが、どう思いますか？" },
    { n: 4, title: "価格反応確認", desc: "日常の支出と比較するよう誘導する", ex: "月額500円だったらどう思いますか？" },
    { n: 5, title: "競合比較", desc: "既存サービスとの違いを聞く", ex: "今使っている方法と比べてどう違いますか？" },
  ];

  const s = { background: "#080810", color: "#e8e6f0", minHeight: "100vh", fontFamily: "sans-serif" };

  return (
    <div style={s}>
      <div style={{ maxWidth: 960, margin: "0 auto", padding: "24px 20px" }}>
        <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: 20 }}>
          <h1 style={{ fontSize: 22, fontWeight: 800 }}>PersoLabo<span style={{ color: "#6c63ff" }}>.</span></h1>
          <button onClick={reset} style={{ padding: "6px 14px", background: "none", border: "1px solid #2e2e38", borderRadius: 6, color: "#605e80", fontSize: 12, cursor: "pointer" }}>← やり直す</button>
        </div>

        {error && <div style={{ background: "rgba(255,101,132,0.1)", border: "1px solid rgba(255,101,132,0.3)", borderRadius: 8, padding: "10px 14px", marginBottom: 16, fontSize: 12, color: "#ff6584" }}>{error}</div>}

        <div style={{ display: "flex", gap: 8, flexWrap: "wrap", marginBottom: 18 }}>
          {personas.map((persona, i) => (
            <div key={i} onClick={() => setCurrentIdx(i)}
              style={{ padding: "7px 14px", borderRadius: 20, cursor: "pointer", border: `1px solid ${currentIdx === i ? "#6c63ff" : "#2e2e38"}`, background: currentIdx === i ? "rgba(108,99,255,0.15)" : "#13131a", color: currentIdx === i ? "#a09eff" : "#9896a8", fontSize: 12 }}>
              {persona.name} <span style={{ fontSize: 10, color: "#605e80" }}>{persona.age}歳</span>
            </div>
          ))}
        </div>

        <div style={{ display: "flex", gap: 0, borderBottom: "1px solid #1e1e2a", marginBottom: 20 }}>
          {[["single","1対1インタビュー"],["all","全員同時"],["analysis","分析レポート"]].map(([v,l]) => (
            <div key={v} onClick={() => setViewTab(v as "single"|"all"|"analysis")}
              style={{ padding: "9px 18px", cursor: "pointer", fontSize: 12, color: viewTab === v ? "#6c63ff" : "#605e80", borderBottom: `2px solid ${viewTab === v ? "#6c63ff" : "transparent"}`, marginBottom: -1 }}>
              {l}
            </div>
          ))}
        </div>

        {viewTab === "single" && p && (
          <div style={{ display: "grid", gridTemplateColumns: "1fr 300px", gap: 16 }}>
            <div style={{ background: "#13131a", border: "1px solid #1e1e2a", borderRadius: 14, padding: 20 }}>
              <div style={{ display: "flex", alignItems: "center", gap: 12, marginBottom: 16, paddingBottom: 14, borderBottom: "1px solid #1e1e2a" }}>
                <div style={{ width: 36, height: 36, borderRadius: "50%", background: "linear-gradient(135deg, #6c63ff, #a09eff)", display: "flex", alignItems: "center", justifyContent: "center", fontSize: 12, fontWeight: 700, color: "#fff" }}>
                  {p.name?.slice(0,2)}
                </div>
                <div>
                  <div style={{ fontWeight: 700, fontSize: 14 }}>{p.name}</div>
                  <div style={{ fontSize: 11, color: "#605e80" }}>{p.age}歳 · {p.nationality} · {p.job}</div>
                </div>
              </div>

              <div ref={chatRef} style={{ maxHeight: 360, overflowY: "auto", marginBottom: 12 }}>
                {(histories[currentIdx] || []).length === 0 && (
                  <div style={{ fontSize: 12, color: "#5a5870", textAlign: "center", padding: "30px 0" }}>最初の質問を入力してください</div>
                )}
                {(histories[currentIdx] || []).map((m, i) => (
                  <div key={i} style={{ marginBottom: 10 }}>
                    <div style={{ fontSize: 10, color: "#5a5870", marginBottom: 4, textTransform: "uppercase", letterSpacing: 0.5 }}>{m.role === "user" ? "開発者" : p.name}</div>
                    <div style={{ background: m.role === "user" ? "#1a1a24" : "rgba(108,99,255,0.08)", border: `1px solid ${m.role === "user" ? "#2e2e38" : "rgba(108,99,255,0.2)"}`, borderRadius: m.role === "user" ? "10px 10px 10px 2px" : "10px 10px 2px 10px", padding: "10px 14px", fontSize: 13, lineHeight: 1.6, whiteSpace: "pre-wrap", color: "#e8e6f0" }}>
                      {m.content}
                    </div>
                  </div>
                ))}
                {singleLoading && (
                  <div>
                    <div style={{ fontSize: 10, color: "#5a5870", marginBottom: 4 }}>{p.name}</div>
                    <div style={{ background: "rgba(108,99,255,0.08)", border: "1px solid rgba(108,99,255,0.2)", borderRadius: "10px 10px 2px 10px", padding: "10px 14px", fontSize: 13, color: "#605e80" }}>考え中...</div>
                  </div>
                )}
              </div>

              {pastedImage && (
                <div style={{ marginBottom: 8, position: "relative", display: "inline-block" }}>
                  <img src={pastedImage} alt="screenshot" style={{ maxHeight: 80, borderRadius: 6, border: "1px solid #2e2e38" }} />
                  <button onClick={() => setPastedImage(null)}
                    style={{ position: "absolute", top: -6, right: -6, width: 18, height: 18, borderRadius: "50%", background: "#ff6584", border: "none", color: "#fff", fontSize: 10, cursor: "pointer" }}>
                    ✕
                  </button>
                </div>
              )}

              <div style={{ display: "flex", gap: 8 }}>
                <input ref={qRef}
                  style={{ flex: 1, padding: "9px 12px", background: "#1a1a24", border: "1px solid #2e2e38", borderRadius: 8, color: "#e8e6f0", fontSize: 13 }}
                  placeholder="質問を入力... (Enterで送信 / 画像貼り付け可)"
                  onKeyDown={e => e.key === "Enter" && askSingle()}
                  onPaste={(e) => {
                    const items = e.clipboardData?.items;
                    if (!items) return;
                    for (const item of Array.from(items)) {
                      if (item.type.startsWith("image/")) {
                        e.preventDefault();
                        const file = item.getAsFile();
                        if (file) handleScreenshot(file);
                        break;
                      }
                    }
                  }}
                />
                <button onClick={askSingle} disabled={singleLoading}
                  style={{ padding: "0 16px", background: "#6c63ff", border: "none", borderRadius: 8, color: "#fff", fontSize: 13, cursor: "pointer", opacity: singleLoading ? 0.5 : 1 }}>
                  送信
                </button>
                <button onClick={isRecording ? stopVoice : startVoice}
                  style={{ padding: "0 14px", background: isRecording ? "#ff6584" : "#1a1a24", border: `1px solid ${isRecording ? "#ff6584" : "#2e2e38"}`, borderRadius: 8, color: "#fff", fontSize: 13, cursor: "pointer" }}>
                  {isRecording ? "⏹" : "🎤"}
                </button>
                <button onClick={() => fileInputRef.current?.click()}
                  style={{ padding: "0 14px", background: "#1a1a24", border: "1px solid #2e2e38", borderRadius: 8, color: "#e8e6f0", fontSize: 13, cursor: "pointer" }}>
                  📸
                </button>
                <input ref={fileInputRef} type="file" accept="image/*" style={{ display: "none" }}
                  onChange={(e) => { const f = e.target.files?.[0]; if (f) handleScreenshot(f); }} />
              </div>
            </div>

            <div>
              <div style={{ background: "#13131a", border: "1px solid #1e1e2a", borderRadius: 14, padding: 16, marginBottom: 14 }}>
                <div style={{ fontSize: 12, fontWeight: 700, marginBottom: 12 }}>インタビューガイド</div>
                {guideSteps.map((g, i) => (
                  <div key={i} onClick={() => setGuideStep(i)}
                    style={{ padding: "8px 10px", borderRadius: 8, border: `1px solid ${guideStep === i ? "#6c63ff" : "#1e1e2a"}`, background: guideStep === i ? "rgba(108,99,255,0.08)" : "none", marginBottom: 6, cursor: "pointer" }}>
                    <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
                      <div style={{ width: 18, height: 18, borderRadius: "50%", background: guideStep === i ? "#6c63ff" : "#1e1e2a", display: "flex", alignItems: "center", justifyContent: "center", fontSize: 10, fontWeight: 700, color: guideStep === i ? "#fff" : "#605e80", flexShrink: 0 }}>{g.n}</div>
                      <span style={{ fontSize: 11, color: guideStep === i ? "#a09eff" : "#605e80" }}>{g.title}</span>
                    </div>
                    {guideStep === i && (
                      <div style={{ marginTop: 8, marginLeft: 26 }}>
                        <div style={{ fontSize: 11, color: "#9896a8", marginBottom: 6, lineHeight: 1.6 }}>{g.desc}</div>
                        <div style={{ background: "rgba(255,179,71,0.06)", border: "1px solid rgba(255,179,71,0.2)", borderRadius: 6, padding: "8px 10px", fontSize: 11, color: "#ffb347" }}>例: "{g.ex}"</div>
                      </div>
                    )}
                  </div>
                ))}
                <div style={{ display: "flex", gap: 6, marginTop: 10 }}>
                  <button onClick={() => setGuideStep(Math.max(0, guideStep-1))} style={{ flex: 1, padding: "6px 0", background: "#1a1a24", border: "1px solid #2e2e38", borderRadius: 6, color: "#9896a8", fontSize: 11, cursor: "pointer" }}>← 前</button>
                  <button onClick={() => setGuideStep(Math.min(4, guideStep+1))} style={{ flex: 1, padding: "6px 0", background: "#6c63ff", border: "none", borderRadius: 6, color: "#fff", fontSize: 11, cursor: "pointer" }}>次 →</button>
                </div>
              </div>

              <div style={{ background: "#13131a", border: "1px solid #1e1e2a", borderRadius: 14, padding: 16 }}>
                <div style={{ fontSize: 12, fontWeight: 700, marginBottom: 10 }}>チェックリスト</div>
                {[
                  { done: (histories[currentIdx]?.length || 0) >= 2, text: "現在の解決方法を聞きましたか？" },
                  { done: (histories[currentIdx]?.length || 0) >= 4, text: "価格反応を確認しましたか？" },
                  { done: (histories[currentIdx]?.length || 0) >= 6, text: "解約条件を把握しましたか？" },
                  { done: competitorStr.length > 0, text: "競合サービスを言及しましたか？" },
                ].map((c, i) => (
                  <div key={i} style={{ display: "flex", alignItems: "center", gap: 8, marginBottom: 7, fontSize: 11, color: c.done ? "#43e8b0" : "#605e80" }}>
                    <span>{c.done ? "✅" : "⬜"}</span>{c.text}
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}

        {viewTab === "all" && (
          <div>
            <div style={{ background: "#13131a", border: "1px solid #1e1e2a", borderRadius: 14, padding: 16, marginBottom: 14 }}>
              <div style={{ fontSize: 11, color: "#5a5870", textTransform: "uppercase", letterSpacing: 1, marginBottom: 10 }}>質問するペルソナを選択</div>
              <div style={{ display: "flex", gap: 14, flexWrap: "wrap", marginBottom: 12 }}>
                {personas.map((persona, i) => (
                  <label key={i} style={{ display: "flex", alignItems: "center", gap: 6, fontSize: 12, cursor: "pointer", color: "#9896a8" }}>
                    <input type="checkbox" checked={checkedPersonas.includes(i)} onChange={() => toggleCheckedPersona(i)} style={{ accentColor: "#6c63ff" }} />
                    {persona.name} <span style={{ color: "#605e80", fontSize: 11 }}>{persona.age}歳</span>
                  </label>
                ))}
              </div>
              <div style={{ display: "flex", gap: 8 }}>
                <input ref={qAllRef} style={{ flex: 1, padding: "9px 12px", background: "#1a1a24", border: "1px solid #2e2e38", borderRadius: 8, color: "#e8e6f0", fontSize: 13 }}
                  placeholder={`選択した${checkedPersonas.length}人に同時に質問します...`}
                  onKeyDown={e => e.key === "Enter" && askAll()} />
                <button onClick={askAll} disabled={allLoading || checkedPersonas.length === 0}
                  style={{ padding: "0 16px", background: "#6c63ff", border: "none", borderRadius: 8, color: "#fff", fontSize: 13, cursor: "pointer", opacity: allLoading ? 0.5 : 1 }}>
                  {allLoading ? "送信中..." : "送信"}
                </button>
              </div>
            </div>
            <div ref={allRef} />
          </div>
        )}

        {viewTab === "analysis" && (
          <div style={{ background: "#13131a", border: "1px solid #1e1e2a", borderRadius: 14, padding: 24 }}>
            <div style={{ fontSize: 14, fontWeight: 700, marginBottom: 14 }}>インタビュー分析レポート</div>
            <div style={{ fontSize: 12, color: "#605e80", marginBottom: 16 }}>インタビューを2〜3回以上行ってから分析を生成してください。</div>
            <button onClick={runAnalysis} disabled={analysisLoading}
              style={{ width: "100%", padding: 12, background: "#6c63ff", border: "none", borderRadius: 8, color: "#fff", fontSize: 14, fontWeight: 600, cursor: "pointer", opacity: analysisLoading ? 0.5 : 1, marginBottom: 16 }}>
              {analysisLoading ? "分析中..." : "分析レポートを生成する →"}
            </button>
            {analysisText && (
              <div style={{ background: "#1a1a24", borderRadius: 10, padding: 20, whiteSpace: "pre-wrap", fontSize: 13, lineHeight: 1.9, color: "#9896a8", border: "1px solid #2e2e38" }}>
                {analysisText}
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
