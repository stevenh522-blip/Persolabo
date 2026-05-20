export function extractJSON(raw: string): unknown {
  let s = raw.trim();
  s = s.replace(/^```json\s*/m, "").replace(/^```\s*/m, "").replace(/\s*```$/m, "");
  
  // 배열인지 확인
  const arrStart = s.indexOf("[");
  const arrEnd = s.lastIndexOf("]");
  if (arrStart !== -1 && arrEnd !== -1) {
    return JSON.parse(s.slice(arrStart, arrEnd + 1));
  }
  
  // 객체인지 확인
  const objStart = s.indexOf("{");
  const objEnd = s.lastIndexOf("}");
  if (objStart !== -1 && objEnd !== -1) {
    return JSON.parse(s.slice(objStart, objEnd + 1));
  }
  
  throw new Error("JSONが見つかりません");
}

export function safeExtractJSON(raw: string): unknown | null {
  try {
    return extractJSON(raw);
  } catch {
    return null;
  }
}