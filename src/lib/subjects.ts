import type { SubjectId, SubmissionMode } from "./types";

export interface SubjectMeta {
  id: SubjectId;
  name: string;
  shortName: string;
  code: string;
  accent: string;
  accentSoft: string;
  accentBorder: string;
  accentText: string;
  badgeBg: string;
  defaultMode: SubmissionMode;
  paperStructure: string;
  paperSummary: string;
  questionStyleGuide: string;
  examDurationMinutes: {
    part1: number;
    part2: number;
  };
}

export const SUBJECT_LIST: SubjectId[] = [
  "combined_maths",
  "physics",
  "chemistry",
];

export const SUBJECTS: Record<SubjectId, SubjectMeta> = {
  combined_maths: {
    id: "combined_maths",
    name: "Combined Mathematics",
    shortName: "Maths",
    code: "10",
    accent: "var(--accent-maths)",
    accentSoft: "var(--accent-maths-soft)",
    accentBorder: "var(--accent-maths-border)",
    accentText: "var(--accent-maths-ink)",
    badgeBg: "var(--accent-maths-soft)",
    defaultMode: "handwritten_notes",
    paperStructure: "Paper I (Pure) & Paper II (Applied) · Each 3h",
    paperSummary:
      "Each paper has Part A (10 compulsory short structured questions × 25 marks) and Part B (answer 5 of 7 extended questions × 150 marks).",
    questionStyleGuide:
      "Use Sri Lankan A/L Combined Mathematics style: Pure (Paper I) and Applied (Paper II) multi-part structured problems with 'Show that', 'Prove that', 'Hence find' steps and clear line-by-line marking scheme rubrics. Include occasional diagnostic MCQs for rapid daily recall.",
    examDurationMinutes: { part1: 180, part2: 180 },
  },
  physics: {
    id: "physics",
    name: "Physics",
    shortName: "Physics",
    code: "01",
    accent: "var(--accent-physics)",
    accentSoft: "var(--accent-physics-soft)",
    accentBorder: "var(--accent-physics-border)",
    accentText: "var(--accent-physics-ink)",
    badgeBg: "var(--accent-physics-soft)",
    defaultMode: "pdf_and_sums",
    paperStructure: "Paper I (50 MCQs · 2h) & Paper II (3h)",
    paperSummary:
      "Paper I has 50 five-option MCQs (A–E). Paper II has Part A (4 compulsory structured essays × 10 marks) and Part B (4 of 6 essays × 15 marks).",
    questionStyleGuide:
      "Use Sri Lankan A/L Physics style: 5-option MCQs (A–E) covering proportional reasoning, graph interpretation, assertion/true-false combinations, and numerical calculations (taking g = 10 m s^-2 unless stated), plus multi-part structured essay questions tied to derivations and practicals.",
    examDurationMinutes: { part1: 120, part2: 180 },
  },
  chemistry: {
    id: "chemistry",
    name: "Chemistry",
    shortName: "Chemistry",
    code: "02",
    accent: "var(--accent-chemistry)",
    accentSoft: "var(--accent-chemistry-soft)",
    accentBorder: "var(--accent-chemistry-border)",
    accentText: "var(--accent-chemistry-ink)",
    badgeBg: "var(--accent-chemistry-soft)",
    defaultMode: "handwritten_notes",
    paperStructure: "Paper I (50 MCQs · 2h) & Paper II (3h)",
    paperSummary:
      "Paper I has 50 five-option MCQs (A–E). Paper II has Part A (4 compulsory structured essays), Part B (2 of 3 essays), and Part C (2 of 3 essays).",
    questionStyleGuide:
      "Use Sri Lankan A/L Chemistry style: 5-option MCQs (A–E) including (a),(b),(c),(d) statement combinations and assertion-reason questions, plus structured essays testing periodic trends, balanced equations, organic mechanisms, ICE tables, and practical observations.",
    examDurationMinutes: { part1: 120, part2: 180 },
  },
};

export const DAYS_OF_WEEK = [
  { value: 1, label: "Monday", short: "Mon" },
  { value: 2, label: "Tuesday", short: "Tue" },
  { value: 3, label: "Wednesday", short: "Wed" },
  { value: 4, label: "Thursday", short: "Thu" },
  { value: 5, label: "Friday", short: "Fri" },
  { value: 6, label: "Saturday", short: "Sat" },
  { value: 0, label: "Sunday", short: "Sun" },
];

export const SUBMISSION_MODE_LABELS: Record<
  SubmissionMode,
  { label: string; short: string; description: string }
> = {
  handwritten_notes: {
    label: "Handwritten Notes",
    short: "Notes Photos",
    description: "Photograph notebook pages, derivations, or reactions.",
  },
  pdf_and_sums: {
    label: "Tute PDF + Worked Sums",
    short: "PDF + Sums",
    description: "Upload the class PDF tute along with photos of worked sums.",
  },
  worked_sums: {
    label: "Worked Sums Only",
    short: "Sums Only",
    description: "Photograph classwork problems and solutions done today.",
  },
};

export interface TermPreset {
  id: string;
  label: string;
  shortLabel: string;
  grade: 12 | 13;
  term: 1 | 2 | 3;
  description: string;
}

export const TERM_PRESETS: TermPreset[] = [
  {
    id: "g12_t1",
    label: "Grade 12 · Term 1",
    shortLabel: "G12 T1",
    grade: 12,
    term: 1,
    description: "All units scheduled up to Grade 12 Term 1.",
  },
  {
    id: "g12_t2",
    label: "Grade 12 · Term 2",
    shortLabel: "G12 T2",
    grade: 12,
    term: 2,
    description: "Cumulative syllabus from Grade 12 Term 1 through Term 2.",
  },
  {
    id: "g12_t3",
    label: "Grade 12 · Term 3 (Year End)",
    shortLabel: "G12 T3",
    grade: 12,
    term: 3,
    description: "Full Grade 12 syllabus (Terms 1–3).",
  },
  {
    id: "g13_t1",
    label: "Grade 13 · Term 1",
    shortLabel: "G13 T1",
    grade: 13,
    term: 1,
    description: "All Grade 12 units plus Grade 13 Term 1.",
  },
  {
    id: "g13_t2",
    label: "Grade 13 · Term 2",
    shortLabel: "G13 T2",
    grade: 13,
    term: 2,
    description: "Cumulative syllabus through Grade 13 Term 2.",
  },
  {
    id: "g13_t3",
    label: "Grade 13 · Term 3 (Full A/L)",
    shortLabel: "Full A/L",
    grade: 13,
    term: 3,
    description: "Complete Grades 12 & 13 A/L syllabus.",
  },
];

export function formatTime12h(time24: string): string {
  const [hStr, mStr] = time24.split(":");
  const h = Number(hStr);
  const m = Number(mStr);
  if (Number.isNaN(h) || Number.isNaN(m)) return time24;
  const suffix = h >= 12 ? "PM" : "AM";
  const h12 = h % 12 === 0 ? 12 : h % 12;
  return `${h12}:${String(m).padStart(2, "0")} ${suffix}`;
}

export function getDayLabel(dayOfWeek: number, short = false): string {
  const found = DAYS_OF_WEEK.find((d) => d.value === dayOfWeek);
  return found ? (short ? found.short : found.label) : "";
}

export function toISODate(date: Date): string {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, "0");
  const d = String(date.getDate()).padStart(2, "0");
  return `${y}-${m}-${d}`;
}

export function isUnitInTermPreset(
  unit: { grade: 12 | 13; primaryTerm: 1 | 2 | 3 },
  preset: TermPreset
): boolean {
  const unitScore = unit.grade * 10 + unit.primaryTerm;
  const presetScore = preset.grade * 10 + preset.term;
  return unitScore <= presetScore;
}
