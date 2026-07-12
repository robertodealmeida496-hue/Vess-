"use client";

import { useEffect, useRef, useState } from "react";

interface Msg {
  role: "user" | "assistant";
  content: string;
}

const SUGESTOES = [
  "Quais são as 18 províncias de Angola?",
  "Data da Independência Nacional",
  "Hierarquia de patentes da PNA",
  "Cores e simbolismo da Bandeira Nacional",
];

export default function Page() {
  const [messages, setMessages] = useState<Msg[]>([]);
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const scrollRef = useRef<HTMLDivElement>(null);
  const seq = useRef(0);

  useEffect(() => {
    scrollRef.current?.scrollTo({
      top: scrollRef.current.scrollHeight,
      behavior: "smooth",
    });
  }, [messages, loading]);

  async function send(text: string) {
    const clean = text.trim();
    if (!clean || loading) return;

    const next = [...messages, { role: "user" as const, content: clean }];
    setMessages(next);
    setInput("");
    setError(null);
    setLoading(true);

    try {
      const res = await fetch("/api/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ messages: next }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data?.error || "Falha na transmissão.");
      setMessages((m) => [...m, { role: "assistant", content: data.reply }]);
    } catch (e: any) {
      setError(e?.message || "Erro de ligação ao servidor.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <main style={styles.main}>
      <header style={styles.header}>
        <div style={styles.watermark}>USO INTERNO</div>
        <div style={styles.headerTop}>
          <div style={styles.badge}>
            <span style={styles.badgeStripeRed} />
            <span style={styles.badgeStripeBlack} />
          </div>
          <div>
            <div style={styles.kicker}>REPÚBLICA DE ANGOLA · POLÍCIA NACIONAL</div>
            <h1 style={styles.title}>VESSÓ</h1>
            <div style={styles.subtitle}>Assistente de Preparação · Concurso Público</div>
          </div>
        </div>
        <div style={styles.statusBar}>
          <span style={styles.statusDot} />
          LIGAÇÃO SEGURA — SESSÃO {String(1).padStart(4, "0")}
        </div>
      </header>

      <section ref={scrollRef} style={styles.log}>
        {messages.length === 0 && (
          <div style={styles.empty}>
            <p style={styles.emptyText}>
              Sistema pronto. Coloque a sua questão sobre Cultura Geral,
              História, Geografia, Educação Cívica ou Legislação.
            </p>
            <div style={styles.chips}>
              {SUGESTOES.map((s) => (
                <button key={s} style={styles.chip} onClick={() => send(s)}>
                  {s}
                </button>
              ))}
            </div>
          </div>
        )}

        {messages.map((m, i) => {
          seq.current = i + 1;
          return (
            <div key={i} style={styles.entry}>
              <div style={styles.entryTag}>
                <span
                  style={{
                    ...styles.tagLabel,
                    color: m.role === "user" ? "#c9a24b" : "#c1272d",
                  }}
                >
                  {m.role === "user" ? "UTILIZADOR" : "VESSÓ"}
                </span>
                <span style={styles.tagIndex}>
                  #{String(i + 1).padStart(3, "0")}
                </span>
              </div>
              <div style={styles.entryBody}>{m.content}</div>
            </div>
          );
        })}

        {loading && (
          <div style={styles.entry}>
            <div style={styles.entryTag}>
              <span style={{ ...styles.tagLabel, color: "#c1272d" }}>
                VESSÓ
              </span>
              <span style={styles.tagIndex}>A PROCESSAR…</span>
            </div>
            <div style={styles.entryBody}>
              <span style={styles.blink}>▍</span>
            </div>
          </div>
        )}

        {error && <div style={styles.errorBox}>ERRO: {error}</div>}
      </section>

      <form
        style={styles.inputBar}
        onSubmit={(e) => {
          e.preventDefault();
          send(input);
        }}
      >
        <span style={styles.prompt}>&gt;</span>
        <input
          style={styles.input}
          placeholder="Escreva a sua pergunta…"
          value={input}
          onChange={(e) => setInput(e.target.value)}
          disabled={loading}
          autoFocus
        />
        <button style={styles.send} type="submit" disabled={loading}>
          ENVIAR
        </button>
      </form>
    </main>
  );
}

const styles: Record<string, React.CSSProperties> = {
  main: {
    display: "flex",
    flexDirection: "column",
    height: "100dvh",
    maxWidth: 720,
    margin: "0 auto",
  },
  header: {
    position: "relative",
    overflow: "hidden",
    padding: "20px 20px 14px",
    borderBottom: "1px solid #33291f",
    background:
      "linear-gradient(180deg, rgba(193,39,45,0.10), transparent 70%)",
  },
  watermark: {
    position: "absolute",
    top: 6,
    right: -30,
    transform: "rotate(14deg)",
    fontFamily: "var(--mono)",
    fontSize: 11,
    letterSpacing: 3,
    color: "rgba(242,234,217,0.08)",
    fontWeight: 700,
    pointerEvents: "none",
  },
  headerTop: { display: "flex", alignItems: "center", gap: 14 },
  badge: {
    width: 40,
    height: 40,
    borderRadius: "50%",
    overflow: "hidden",
    flexShrink: 0,
    display: "flex",
    border: "2px solid #c9a24b",
  },
  badgeStripeRed: { flex: 1, background: "#c1272d" },
  badgeStripeBlack: { flex: 1, background: "#0c0a09" },
  kicker: {
    fontFamily: "var(--mono)",
    fontSize: 10,
    letterSpacing: 2,
    color: "#a89c88",
    textTransform: "uppercase",
  },
  title: {
    margin: "2px 0 0",
    fontSize: 30,
    fontWeight: 800,
    letterSpacing: 2,
    color: "#f2ead9",
  },
  subtitle: {
    fontSize: 12.5,
    color: "#c9a24b",
    marginTop: 1,
  },
  statusBar: {
    marginTop: 14,
    fontFamily: "var(--mono)",
    fontSize: 10.5,
    letterSpacing: 1.5,
    color: "#7d9c7a",
    display: "flex",
    alignItems: "center",
    gap: 7,
  },
  statusDot: {
    width: 6,
    height: 6,
    borderRadius: "50%",
    background: "#7d9c7a",
    boxShadow: "0 0 6px #7d9c7a",
  },
  log: {
    flex: 1,
    overflowY: "auto",
    padding: "16px 18px",
    display: "flex",
    flexDirection: "column",
    gap: 16,
  },
  empty: {
    marginTop: 20,
    display: "flex",
    flexDirection: "column",
    gap: 14,
  },
  emptyText: {
    color: "#a89c88",
    fontSize: 14,
    lineHeight: 1.6,
    margin: 0,
  },
  chips: { display: "flex", flexWrap: "wrap", gap: 8 },
  chip: {
    background: "#191410",
    border: "1px solid #33291f",
    color: "#f2ead9",
    fontSize: 12.5,
    padding: "8px 12px",
    borderRadius: 3,
    cursor: "pointer",
    textAlign: "left",
  },
  entry: {
    borderLeft: "2px solid #33291f",
    paddingLeft: 12,
  },
  entryTag: {
    display: "flex",
    alignItems: "baseline",
    gap: 8,
    marginBottom: 4,
    fontFamily: "var(--mono)",
  },
  tagLabel: { fontSize: 11, fontWeight: 700, letterSpacing: 1.5 },
  tagIndex: { fontSize: 10, color: "#5c5348" },
  entryBody: {
    fontSize: 15,
    lineHeight: 1.65,
    color: "#f2ead9",
    whiteSpace: "pre-wrap",
  },
  blink: { color: "#c1272d", animation: "blink 1s steps(2) infinite" },
  errorBox: {
    border: "1px solid #7a1a1e",
    background: "rgba(122,26,30,0.15)",
    color: "#e2a3a3",
    padding: "10px 12px",
    fontSize: 12.5,
    fontFamily: "var(--mono)",
    borderRadius: 3,
  },
  inputBar: {
    display: "flex",
    alignItems: "center",
    gap: 8,
    padding: "12px 14px",
    borderTop: "1px solid #33291f",
    background: "#150f0c",
  },
  prompt: { color: "#c9a24b", fontFamily: "var(--mono)", fontSize: 16 },
  input: {
    flex: 1,
    background: "transparent",
    border: "none",
    outline: "none",
    color: "#f2ead9",
    fontSize: 15,
    fontFamily: "var(--sans)",
  },
  send: {
    background: "#c1272d",
    color: "#f2ead9",
    border: "none",
    padding: "10px 16px",
    fontSize: 12,
    fontWeight: 700,
    letterSpacing: 1,
    borderRadius: 3,
    cursor: "pointer",
  },
};
