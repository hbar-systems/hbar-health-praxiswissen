/**
 * hbar.health — Praxis-Wissen ("Frag die Praxis")
 *
 * A Q&A surface over the practice's OWN documents (QM-Handbuch, Hygieneplan,
 * Notfallabläufe, interne Regelungen). The MFA / Vertretungsarzt asks a question;
 * the brain retrieves over the practice-knowledge corpus via the llm.complete
 * bridge and answers WITH sources. No patient data, no device question — the app
 * that proves the brain and personalizes on day one with the clinic's real docs.
 */

import React, { useEffect, useRef, useState } from "react";
import { createRoot } from "react-dom/client";
import { type Theme, getStoredTheme, storeTheme, colors } from "./theme";
import { llmComplete, inBrain } from "./brainBridge";
import "./styles.css";

const SYSTEM_PROMPT =
  "Du bist das interne Wissenssystem dieser Arztpraxis. Beantworte die Frage der " +
  "Mitarbeiterin/des Mitarbeiters ausschließlich anhand der hinterlegten Praxis-" +
  "Dokumente (QM-Handbuch, Hygieneplan, Notfall- und Ablaufregelungen, interne " +
  "Vereinbarungen). Fasse dich kurz, klar und konkret. Wenn die Information in den " +
  "Dokumenten nicht enthalten ist, sage das ausdrücklich und rate nicht. Nenne, " +
  "wenn möglich, das zugrunde liegende Dokument. Kein Patientendatenbezug.";

const EXAMPLES = [
  "Wie melden wir eine Nadelstichverletzung?",
  "Wo steht die Urlaubsregelung?",
  "Wie läuft ein Rezeptwunsch bei uns ab?",
  "Was ist bei der Sterilisation laut Hygieneplan zu beachten?",
  "Wer ist Ersthelfer und wo hängt der Notfallplan?",
];

function errorMessage(code: string): string {
  switch (code) {
    case "not_in_brain":
      return "Praxis-Wissen beantwortet Fragen nur innerhalb des Praxis-Brains.";
    case "permission_denied":
      return "Der Zugriff auf die Wissensbasis ist noch nicht freigegeben (Berechtigung im Brain bestätigen).";
    case "llm_complete_timeout":
      return "Zeitüberschreitung — das Modell hat nicht rechtzeitig geantwortet. Bitte erneut versuchen.";
    default:
      return "Antwort konnte nicht erzeugt werden (Modell nicht verfügbar). Bitte später erneut versuchen.";
  }
}

function App() {
  const [theme, setTheme] = useState<Theme>(getStoredTheme);
  const c = colors(theme);
  const [question, setQuestion] = useState("");
  const [answer, setAnswer] = useState<{ text: string; sources: string[] } | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const inputRef = useRef<HTMLTextAreaElement>(null);

  const toggleTheme = () => {
    const next: Theme = theme === "light" ? "dark" : "light";
    setTheme(next);
    storeTheme(next);
  };

  useEffect(() => {
    inputRef.current?.focus();
  }, []);

  const ask = async (q?: string) => {
    const query = (q ?? question).trim();
    if (!query) return;
    setQuestion(query);
    setLoading(true);
    setError(null);
    setAnswer(null);
    try {
      const res = await llmComplete([
        { role: "system", content: SYSTEM_PROMPT },
        { role: "user", content: query },
      ]);
      setAnswer({ text: res.text, sources: res.sources });
    } catch (e) {
      setError(errorMessage(String((e as Error).message || e)));
    } finally {
      setLoading(false);
    }
  };

  const reset = () => {
    setQuestion("");
    setAnswer(null);
    setError(null);
    inputRef.current?.focus();
  };

  const inputStyle: React.CSSProperties = {
    width: "100%",
    minHeight: 64,
    padding: "0.6rem 0.7rem",
    fontSize: "0.95rem",
    border: `1px solid ${c.border}`,
    borderRadius: 8,
    outline: "none",
    background: c.inputBg,
    color: c.text,
    fontFamily: "inherit",
    resize: "vertical",
  };

  return (
    <div style={{ minHeight: "100vh", background: c.bg, color: c.text, padding: "0 1rem" }}>
      <div style={{ maxWidth: 720, margin: "0 auto", paddingTop: "1rem", paddingBottom: "3rem" }}>
        <nav style={{ display: "flex", justifyContent: "space-between", alignItems: "center", padding: "0.7rem 0", borderBottom: `1px solid ${c.navBorder}`, marginBottom: "1.25rem" }}>
          <span style={{ fontSize: "0.9rem", fontWeight: 700, color: c.brand, letterSpacing: "0.04em" }}>hbar.health · Praxis-Wissen</span>
          <button type="button" onClick={toggleTheme} style={{ padding: "0.2rem 0.55rem", fontSize: "0.75rem", fontWeight: 600, border: `1px solid ${c.border}`, borderRadius: 4, background: "transparent", color: c.muted, cursor: "pointer" }}>
            {theme === "light" ? "☀ → ☾" : "☾ → ☀"}
          </button>
        </nav>

        <p style={{ color: c.muted, fontSize: "0.9rem", lineHeight: 1.55, margin: "0 0 1.25rem 0" }}>
          Fragen Sie Ihre eigenen Praxis-Dokumente — QM-Handbuch, Hygieneplan, Abläufe, interne Regelungen.
          Die Antwort kommt mit Quellenangabe. Kein Patientendatenbezug.
        </p>

        {/* Example chips */}
        <div style={{ display: "flex", flexWrap: "wrap", gap: "0.4rem", marginBottom: "0.9rem" }}>
          {EXAMPLES.map((ex) => (
            <button
              key={ex}
              type="button"
              onClick={() => ask(ex)}
              style={{ padding: "0.3rem 0.6rem", fontSize: "0.78rem", border: `1px solid ${c.border}`, borderRadius: 999, background: "transparent", color: c.muted, cursor: "pointer" }}
            >
              {ex}
            </button>
          ))}
        </div>

        {/* Input */}
        <textarea
          ref={inputRef}
          value={question}
          onChange={(e) => setQuestion(e.target.value)}
          placeholder="Ihre Frage an die Praxis-Dokumente…"
          style={inputStyle}
          onKeyDown={(e) => {
            if ((e.metaKey || e.ctrlKey) && e.key === "Enter") ask();
          }}
        />
        <div style={{ display: "flex", gap: "0.6rem", marginTop: "0.6rem", alignItems: "center", flexWrap: "wrap" }}>
          <button type="button" className="rc-btn" disabled={loading || !question.trim()} onClick={() => ask()} style={{ background: c.btnBg, color: c.btnText }}>
            {loading ? "Suche in den Dokumenten…" : "Fragen"}
          </button>
          {(answer || error) && (
            <button type="button" className="rc-small" onClick={reset} style={{ border: `1px solid ${c.border}`, background: "transparent", color: c.muted }}>
              Neue Frage
            </button>
          )}
          {!inBrain() && <span style={{ fontSize: "0.75rem", color: c.muted, fontStyle: "italic" }}>Antworten nur im Praxis-Brain verfügbar</span>}
        </div>

        {/* Error */}
        {error && (
          <div style={{ marginTop: "1.25rem", padding: "0.85rem 1rem", background: c.overdueBg, borderLeft: `4px solid ${c.overdueText}`, borderRadius: 8, color: c.text, fontSize: "0.9rem" }}>
            {error}
          </div>
        )}

        {/* Answer */}
        {answer && (
          <div style={{ marginTop: "1.5rem" }}>
            <div style={{ background: c.card, border: `1px solid ${c.border}`, borderRadius: 10, padding: "1.1rem 1.2rem" }}>
              <div style={{ fontSize: "0.95rem", lineHeight: 1.65, color: c.text, whiteSpace: "pre-wrap" }}>{answer.text}</div>
              {answer.sources.length > 0 && (
                <div style={{ marginTop: "1rem", paddingTop: "0.75rem", borderTop: `1px solid ${c.border}` }}>
                  <div style={{ fontSize: "0.75rem", textTransform: "uppercase", letterSpacing: "0.05em", color: c.muted, marginBottom: "0.4rem" }}>Quellen</div>
                  <ul style={{ margin: 0, paddingLeft: "1.1rem" }}>
                    {answer.sources.map((s, i) => (
                      <li key={i} style={{ fontSize: "0.82rem", color: c.muted, marginBottom: "0.2rem" }}>{s}</li>
                    ))}
                  </ul>
                </div>
              )}
            </div>
          </div>
        )}

        <p style={{ fontSize: "0.75rem", color: c.muted, marginTop: "2rem", lineHeight: 1.55 }}>
          Antworten stammen aus den hinterlegten Praxis-Dokumenten und sind Hinweise — maßgeblich ist
          jeweils das Originaldokument. Praxis-Wissen enthält keine Patientendaten.
        </p>
      </div>
    </div>
  );
}

const root = createRoot(document.getElementById("root")!);
root.render(<App />);
