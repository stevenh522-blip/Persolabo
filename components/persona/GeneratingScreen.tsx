"use client";
import { usePersonaStore } from "@/store/personaStore";

export default function GeneratingScreen() {
  const genStatus = usePersonaStore((s) => s.genStatus);
  return (
    <div style={{ minHeight: "100vh", background: "#080810", display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", color: "#e8e6f0" }}>
      <div style={{ width: 48, height: 48, border: "3px solid #1e1e2a", borderTop: "3px solid #6c63ff", borderRadius: "50%", animation: "spin 0.8s linear infinite", marginBottom: 24 }} />
      <style>{`@keyframes spin { to { transform: rotate(360deg); } }`}</style>
      <div style={{ fontSize: 16, fontWeight: 700, marginBottom: 8 }}>ペルソナ生成中</div>
      <div style={{ fontSize: 12, color: "#605e80" }}>{genStatus}</div>
    </div>
  );
}
