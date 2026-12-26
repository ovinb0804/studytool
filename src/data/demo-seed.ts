import type { StudyStoreState } from "@/lib/types";
import { SEED_QUESTIONS } from "./questions";
import { toISODate } from "@/lib/subjects";

export function buildDemoSeedState(): StudyStoreState {
  const today = new Date();
  const todayIso = toISODate(today);
  const yesterday = new Date(today);
  yesterday.setDate(today.getDate() - 1);
  const yesterdayIso = toISODate(yesterday);
  const twoDaysAgo = new Date(today);
  twoDaysAgo.setDate(today.getDate() - 2);
  const twoDaysAgoIso = toISODate(twoDaysAgo);
  const todayDow = today.getDay();
  const yesterdayDow = yesterday.getDay();

  return {
    user: {
      id: "local-preview-user",
      email: "student@preview.local",
      fullName: "A/L Student (Preview)",
      provider: "local_preview",
      examYear: 2027,
    },
    hasSeenOnboarding: true,
    timetable: [
      {
        id: "slot-phy-1",
        subject: "physics",
        className: "Physics Theory & Sums",
        teacherName: "Mr. Perera",
        dayOfWeek: todayDow,
        startTime: "15:30",
        endTime: "18:00",
        defaultMode: "pdf_and_sums",
      },
      {
        id: "slot-mat-1",
        subject: "combined_maths",
        className: "Combined Maths (Pure)",
        teacherName: "Mr. Fernando",
        dayOfWeek: todayDow,
        startTime: "18:30",
        endTime: "21:00",
        defaultMode: "handwritten_notes",
      },
      {
        id: "slot-che-1",
        subject: "chemistry",
        className: "Chemistry Theory",
        teacherName: "Ms. Silva",
        dayOfWeek: yesterdayDow === todayDow ? (todayDow + 1) % 7 : yesterdayDow,
        startTime: "16:00",
        endTime: "18:30",
        defaultMode: "handwritten_notes",
      },
      {
        id: "slot-mat-2",
        subject: "combined_maths",
        className: "Combined Maths (Applied)",
        teacherName: "Mr. Fernando",
        dayOfWeek: (todayDow + 2) % 7,
        startTime: "08:00",
        endTime: "10:30",
        defaultMode: "handwritten_notes",
      },
      {
        id: "slot-phy-2",
        subject: "physics",
        className: "Physics Paper Class",
        teacherName: "Mr. Perera",
        dayOfWeek: (todayDow + 3) % 7,
        startTime: "15:00",
        endTime: "17:30",
        defaultMode: "pdf_and_sums",
      },
      {
        id: "slot-che-2",
        subject: "chemistry",
        className: "Chemistry Revision",
        teacherName: "Ms. Silva",
        dayOfWeek: (todayDow + 4) % 7,
        startTime: "16:00",
        endTime: "18:30",
        defaultMode: "handwritten_notes",
      },
    ],
    sessions: [
      {
        id: `sess-slot-che-1-${yesterdayIso}`,
        slotId: "slot-che-1",
        subject: "chemistry",
        sessionDate: yesterdayIso,
        status: "submitted",
        unitId: "che-u01",
        submissionId: "sub-demo-che-1",
      },
      {
        id: `sess-slot-phy-seed-${twoDaysAgoIso}`,
        slotId: "slot-phy-1",
        subject: "physics",
        sessionDate: twoDaysAgoIso,
        status: "submitted",
        unitId: "phy-u01",
        submissionId: "sub-demo-phy-1",
      },
    ],
    submissions: [
      {
        id: "sub-demo-che-1",
        sessionId: `sess-slot-che-1-${yesterdayIso}`,
        slotId: "slot-che-1",
        subject: "chemistry",
        unitId: "che-u01",
        submissionMode: "handwritten_notes",
        title: "Quantum Numbers & Ionization Energy Trends",
        mediaFiles: [],
        aiSummaryMd:
          "### Key Takeaways\n- **Four quantum numbers** uniquely define every electron: $n$ (shell), $l$ (subshell $0 \\dots n-1$), $m_l$ (orbital $-l \\dots +l$), and $m_s$ ($\\pm\\frac{1}{2}$).\n- **Ionization Energy Anomalies (Period 2):** $\\text{Be} > \\text{B}$ (full $2s^2$ vs higher-energy $2p^1$) and $\\text{N} > \\text{O}$ (half-filled $2p^3$ vs paired $2p^4$ repulsion).\n- **Hydrogen Spectrum:** Balmer series lands at $n_1 = 2$ (visible); Lyman lands at $n_1 = 1$ (UV).",
        workedSumsMd: "",
        detectedTopics: [
          "Quantum Numbers",
          "Electronic Configuration",
          "First Ionization Energy",
        ],
        coverageGaps: [
          "Your notes didn't include the **Rydberg equation** calculation for hydrogen spectral line wavelengths from NIE Unit 1.4.",
        ],
        legibilityWarnings: [],
        studentNotes: "Teacher said IE anomalies appear almost every year in Paper I.",
        aiModel: "demo-seed",
        submittedAt: yesterday.toISOString(),
      },
      {
        id: "sub-demo-phy-1",
        sessionId: `sess-slot-phy-seed-${twoDaysAgoIso}`,
        slotId: "slot-phy-1",
        subject: "physics",
        unitId: "phy-u01",
        submissionMode: "pdf_and_sums",
        title: "Measurement Tute PDF + Error Propagation Sums",
        mediaFiles: [],
        aiSummaryMd:
          "### Tute Concepts Extracted\n- **Dimensional homogeneity** checks whether every additive term in an equation shares identical base dimensions $[M^a L^b T^c]$.\n- **Least count formula:** $\\text{LC} = 1\\,\\text{MSD} - 1\\,\\text{VSD}$ for Vernier callipers ($0.1\\,\\text{mm}$ typical).",
        workedSumsMd:
          "### Worked Sums Pattern\n1. **Density percentage error sum:** Write $\\rho = \\frac{m}{\\pi r^2 l}$, multiply each relative error by the absolute power ($1, 2, 1$), and sum to get $6\\%$.\n2. **Negative zero error correction:** Always subtract the signed zero error: $\\text{True} = \\text{Observed} - (-\\text{error})$.",
        detectedTopics: [
          "Dimensional Analysis",
          "Vernier Calliper",
          "Error Propagation",
        ],
        coverageGaps: [
          "Spherometer radius of curvature formula $R = \\frac{l^2}{6h} + \\frac{h}{2}$ wasn't covered in today's sums.",
        ],
        legibilityWarnings: [],
        studentNotes: "Focus on micrometer positive/negative zero error before the quiz.",
        aiModel: "demo-seed",
        submittedAt: twoDaysAgo.toISOString(),
      },
    ],
    // Unit 1 of each subject starts completed so users immediately see Unit Unlock in action!
    unitProgress: {
      "phy-u01": "completed",
      "phy-u02": "in_progress",
      "che-u01": "completed",
      "che-u02": "in_progress",
      "mat-p01": "completed",
      "mat-p02": "in_progress",
    },
    customResourceText: {},
    questions: SEED_QUESTIONS,
    quizzes: [],
    pastPapers: [
      {
        id: "pp-phy-2021",
        subject: "physics",
        year: 2021,
        paperLabel: "Paper I (MCQ) — Starter Excerpt",
        questionCount: 1,
        unitsCovered: ["phy-u01"],
        uploadedAt: todayIso,
        sourceName: "Starter Bank (Import full PDFs in Library)",
      },
      {
        id: "pp-che-2022",
        subject: "chemistry",
        year: 2022,
        paperLabel: "Paper I (MCQ) — Starter Excerpt",
        questionCount: 1,
        unitsCovered: ["che-u02"],
        uploadedAt: todayIso,
        sourceName: "Starter Bank (Import full PDFs in Library)",
      },
      {
        id: "pp-mat-2021",
        subject: "combined_maths",
        year: 2021,
        paperLabel: "Paper I Part A — Starter Excerpt",
        questionCount: 1,
        unitsCovered: ["mat-p01"],
        uploadedAt: todayIso,
        sourceName: "Starter Bank (Import full PDFs in Library)",
      },
    ],
  };
}

export function buildFreshEmptyState(): StudyStoreState {
  return {
    user: null,
    hasSeenOnboarding: false,
    timetable: [],
    sessions: [],
    submissions: [],
    unitProgress: {},
    customResourceText: {},
    questions: SEED_QUESTIONS,
    quizzes: [],
    pastPapers: [],
  };
}
