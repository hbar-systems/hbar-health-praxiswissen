/**
 * UI-only i18n for Praxis-Wissen.
 *
 * Only the interface microcopy (subtitle, buttons, placeholders, hints, error
 * states, source label, disclaimer) is translated so a non-German operator can
 * read the app and switch back to German for the doctor. The German system
 * prompt sent to the brain, the app id, the "hbar.health" brand and the German
 * example QUERIES are never altered — only the displayed chip LABELS switch.
 * Model answers are returned as-is.
 *
 * STORAGE_KEY is shared across the hbar.health app suite so the language choice
 * carries between apps.
 */

export type Lang = "de" | "en";

const STORAGE_KEY = "hbar-health-lang";

export function getStoredLang(): Lang {
  try {
    const v = localStorage.getItem(STORAGE_KEY);
    if (v === "en") return "en";
  } catch {
    // SSR or blocked localStorage — fall back
  }
  return "de";
}

export function storeLang(lang: Lang): void {
  try {
    localStorage.setItem(STORAGE_KEY, lang);
  } catch {
    // ignore
  }
}

/**
 * Example chip: `label` is what the user sees (translated); `query` is the
 * German question actually sent to the brain (never translated).
 */
export interface ExampleChip {
  label: string;
  query: string;
}

export interface Strings {
  subtitle: string;
  examples: ExampleChip[];
  placeholder: string;
  askButton: string;
  searchingButton: string;
  newQuestion: string;
  notInBrainHint: string;
  sourcesLabel: string;
  disclaimer: string;
  // Error states (keyed off bridge error codes)
  errNotInBrain: string;
  errPermissionDenied: string;
  errTimeout: string;
  errDefault: string;
}

// German example QUERIES — reused verbatim as the query in both languages.
const q1 = "Wie melden wir eine Nadelstichverletzung?";
const q2 = "Wo steht die Urlaubsregelung?";
const q3 = "Wie läuft ein Rezeptwunsch bei uns ab?";
const q4 = "Was ist bei der Sterilisation laut Hygieneplan zu beachten?";
const q5 = "Wer ist Ersthelfer und wo hängt der Notfallplan?";

const de: Strings = {
  subtitle:
    "Fragen Sie Ihre eigenen Praxis-Dokumente — QM-Handbuch, Hygieneplan, Abläufe, interne Regelungen. Die Antwort kommt mit Quellenangabe. Kein Patientendatenbezug.",
  examples: [
    { label: q1, query: q1 },
    { label: q2, query: q2 },
    { label: q3, query: q3 },
    { label: q4, query: q4 },
    { label: q5, query: q5 },
  ],
  placeholder: "Ihre Frage an die Praxis-Dokumente…",
  askButton: "Fragen",
  searchingButton: "Suche in den Dokumenten…",
  newQuestion: "Neue Frage",
  notInBrainHint: "Antworten nur im Praxis-Brain verfügbar",
  sourcesLabel: "Quellen",
  disclaimer:
    "Antworten stammen aus den hinterlegten Praxis-Dokumenten und sind Hinweise — maßgeblich ist jeweils das Originaldokument. Praxis-Wissen enthält keine Patientendaten.",
  errNotInBrain: "Praxis-Wissen beantwortet Fragen nur innerhalb des Praxis-Brains.",
  errPermissionDenied:
    "Der Zugriff auf die Wissensbasis ist noch nicht freigegeben (Berechtigung im Brain bestätigen).",
  errTimeout: "Zeitüberschreitung — das Modell hat nicht rechtzeitig geantwortet. Bitte erneut versuchen.",
  errDefault: "Antwort konnte nicht erzeugt werden (Modell nicht verfügbar). Bitte später erneut versuchen.",
};

const en: Strings = {
  subtitle:
    "Ask your own practice documents — QM manual, hygiene plan, workflows, internal rules. The answer comes with its source. No patient data involved.",
  examples: [
    { label: "How do we report a needlestick injury?", query: q1 },
    { label: "Where are the vacation rules?", query: q2 },
    { label: "How does a prescription request work here?", query: q3 },
    { label: "What does the hygiene plan require for sterilization?", query: q4 },
    { label: "Who is the first-aider and where is the emergency plan posted?", query: q5 },
  ],
  placeholder: "Your question for the practice documents…",
  askButton: "Ask",
  searchingButton: "Searching the documents…",
  newQuestion: "New question",
  notInBrainHint: "Answers are only available inside the practice brain",
  sourcesLabel: "Sources",
  disclaimer:
    "Answers come from the stored practice documents and are guidance only — the original document is always authoritative. Praxis-Wissen contains no patient data.",
  errNotInBrain: "Praxis-Wissen only answers questions inside the practice brain.",
  errPermissionDenied:
    "Access to the knowledge base is not yet granted (confirm the permission in the brain).",
  errTimeout: "Timeout — the model did not respond in time. Please try again.",
  errDefault: "The answer could not be generated (model unavailable). Please try again later.",
};

const strings: Record<Lang, Strings> = { de, en };

export function t(lang: Lang): Strings {
  return strings[lang];
}
