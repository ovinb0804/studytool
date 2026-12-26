"use client";

import React, { Suspense, useMemo, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import Link from "next/link";
import {
  ArrowRight,
  CheckCircle2,
  ClipboardCheck,
  Clock,
  Loader2,
  Sparkles,
  Unlock,
} from "lucide-react";
import { useStudy } from "@/components/StudyContext";
import {
  SUBJECT_LIST,
  SUBJECTS,
  TERM_PRESETS,
  isUnitInTermPreset,
} from "@/lib/subjects";
import { getUnitsBySubject } from "@/data/syllabus";
import type { Question, QuizMode, SubjectId } from "@/lib/types";

type PracticeTab = "term" | "unlock" | "daily";

function PracticeInner() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const tabParam = searchParams.get("tab");
  const initialTab: PracticeTab =
    tabParam === "unlock" || tabParam === "daily" ? tabParam : "term";

  const { state, addQuestions, createQuizSession } = useStudy();
  const [tab, setTab] = useState<PracticeTab>(initialTab);

  // Term Test Builder state
  const [subject, setSubject] = useState<SubjectId>("physics");
  const [scopeKind, setScopeKind] = useState<"preset" | "completed" | "custom">(
    "preset"
  );
  const [presetId, setPresetId] = useState<string>("g12_t1");
  const [customUnitIds, setCustomUnitIds] = useState<string[]>([]);
  const [paperFormat, setPaperFormat] = useState<"mixed" | "mcq" | "structured">(
    "mixed"
  );
  const [mode, setMode] = useState<QuizMode>("tutor");
  const [questionCount, setQuestionCount] = useState<number>(5);
  const [building, setBuilding] = useState(false);
  const [buildError, setBuildError] = useState<string | null>(null);

  const subjectUnits = useMemo(() => getUnitsBySubject(subject), [subject]);

  const activePreset = useMemo(
    () => TERM_PRESETS.find((p) => p.id === presetId) ?? TERM_PRESETS[0],
    [presetId]
  );

  const coveredUnits = useMemo(() => {
    if (scopeKind === "completed") {
      return subjectUnits.filter((u) => state.unitProgress[u.id] === "completed");
    }
    if (scopeKind === "custom") {
      return subjectUnits.filter((u) => customUnitIds.includes(u.id));
    }
    return subjectUnits.filter((u) => isUnitInTermPreset(u, activePreset));
  }, [scopeKind, subjectUnits, state.unitProgress, customUnitIds, activePreset]);

  const matchingBankQuestions = useMemo(() => {
    const unitSet = new Set(coveredUnits.map((u) => u.id));
    return state.questions.filter((q) => {
      if (q.subject !== subject || !unitSet.has(q.unitId)) return false;
      if (paperFormat === "mcq") return q.questionType === "mcq";
      if (paperFormat === "structured") return q.questionType === "structured";
      return true;
    });
  }, [state.questions, subject, coveredUnits, paperFormat]);

  const unlockedUnitsAll = useMemo(
    () =>
      SUBJECT_LIST.flatMap((s) =>
        getUnitsBySubject(s).filter((u) => state.unitProgress[u.id] === "completed")
      ),
    [state.unitProgress]
  );

  const dailyQuizzes = useMemo(
    () => state.quizzes.filter((q) => q.kind === "daily_note"),
    [state.quizzes]
  );

  function toggleCustomUnit(id: string) {
    setCustomUnitIds((prev) =>
      prev.includes(id) ? prev.filter((u) => u !== id) : [...prev, id]
    );
  }

  async function handleBuildTermTest() {
    if (coveredUnits.length === 0) {
      setBuildError("Select at least one covered syllabus unit to build a Term Test.");
      return;
    }

    setBuildError(null);
    setBuilding(true);

    try {
      const label =
        scopeKind === "preset"
          ? activePreset.label
          : scopeKind === "completed"
          ? "Completed Units Only"
          : `${coveredUnits.length} Custom Units`;

      // Try AI generation first if Gemini is configured; merge with bank questions seamlessly
      let finalQuestions: Question[] = [...matchingBankQuestions];

      if (finalQuestions.length < questionCount) {
        try {
          const res = await fetch("/api/generate-quiz", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({
              subject,
              purpose: "term_test",
              title: `${SUBJECTS[subject].name} Term Test (${label})`,
              units: coveredUnits.slice(0, 6).map((u) => ({
                id: u.id,
                title: u.title,
                resourceBookContext: [
                  u.resourceBookSummary,
                  (state.customResourceText[u.id] ?? "").slice(0, 1500),
                ]
                  .filter(Boolean)
                  .join("\n"),
                questionStyles: u.questionStyles,
              })),
              count: Math.max(2, questionCount - finalQuestions.length),
              paperFormat,
            }),
          });
          const json = (await res.json()) as {
            questions?: Omit<Question, "id">[];
          };
          if (res.ok && Array.isArray(json.questions) && json.questions.length > 0) {
            const added = addQuestions(json.questions);
            finalQuestions = [...added, ...finalQuestions];
          }
        } catch {
          // Proceed with local bank questions gracefully
        }
      }

      if (finalQuestions.length === 0) {
        setBuildError(
          "No questions match these exact units & format yet. Try switching format to 'Mixed' or expanding the term preset."
        );
        return;
      }

      const selected = finalQuestions.slice(0, questionCount);
      const timeLimitMinutes =
        mode === "exam"
          ? selected.reduce((mins, q) => mins + (q.questionType === "mcq" ? 3 : 18), 0)
          : undefined;

      const session = createQuizSession({
        title: `${SUBJECTS[subject].shortName} Term Test · ${label}`,
        kind: "term_test",
        mode,
        subject,
        unitIds: coveredUnits.map((u) => u.id),
        questions: selected,
        totalMarks: selected.reduce((s, q) => s + q.marks, 0),
        timeLimitMinutes,
        termPresetLabel: label,
      });

      router.push(`/practice/quiz/${session.id}`);
    } finally {
      setBuilding(false);
    }
  }

  return (
    <div className="space-y-6">
      <header>
        <p className="text-[12.5px] font-medium text-[#7C828C] uppercase tracking-wide">
          Unified Assessment Engine
        </p>
        <h1 className="font-serif text-[32px] leading-[1.15] tracking-tight text-[#1A1D21] mt-1">
          Practice &amp; Term Tests
        </h1>
        <p className="text-[14px] text-[#565D67] mt-1.5 max-w-2xl">
          Prepare for school term tests using questions scoped strictly to the syllabus covered up to that point, complete with step-by-step explanations on how to solve each problem.
        </p>
      </header>

      {/* Tabs */}
      <div className="inline-flex flex-wrap gap-1.5 p-1 rounded-xl bg-[#F3F1EC] border border-[#E7E4DC]">
        {[
          { id: "term" as const, label: "Term Test Builder" },
          { id: "unlock" as const, label: `Unit Unlock (${unlockedUnitsAll.length})` },
          { id: "daily" as const, label: `Daily Note Quizzes (${dailyQuizzes.length})` },
        ].map((item) => (
          <button
            key={item.id}
            type="button"
            onClick={() => setTab(item.id)}
            className={`px-3.5 py-2 rounded-lg text-[13px] font-semibold transition-colors ${
              tab === item.id
                ? "bg-white text-[#1A1D21] shadow-[0_1px_2px_rgba(26,29,33,0.08)]"
                : "text-[#565D67] hover:text-[#1A1D21]"
            }`}
          >
            {item.label}
          </button>
        ))}
      </div>

      {/* TAB 1: TERM TEST BUILDER */}
      {tab === "term" && (
        <div className="grid lg:grid-cols-12 gap-6 items-start">
          <div className="lg:col-span-8 paper-card p-5 sm:p-6 space-y-6">
            {/* Step 1: Subject */}
            <div>
              <span className="block text-[12px] font-semibold uppercase tracking-wider text-[#565D67] mb-2">
                1. Subject
              </span>
              <div className="flex flex-wrap gap-2">
                {SUBJECT_LIST.map((id) => {
                  const s = SUBJECTS[id];
                  const active = subject === id;
                  return (
                    <button
                      key={id}
                      type="button"
                      onClick={() => {
                        setSubject(id);
                        setCustomUnitIds([]);
                        setBuildError(null);
                      }}
                      className={`px-3.5 py-2 rounded-xl text-[13px] font-semibold border transition-colors ${
                        active
                          ? "text-white border-transparent"
                          : "bg-white border-[#E7E4DC] text-[#565D67] hover:bg-[#F5F3EE]"
                      }`}
                      style={active ? { backgroundColor: s.accent } : undefined}
                    >
                      {s.name}
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Step 2: Syllabus Coverage up to that point */}
            <div className="space-y-3">
              <span className="block text-[12px] font-semibold uppercase tracking-wider text-[#565D67]">
                2. Syllabus Covered Up To
              </span>
              <div className="flex flex-wrap gap-2">
                {[
                  { id: "preset" as const, label: "Term Test Preset" },
                  { id: "completed" as const, label: "My Completed Units" },
                  { id: "custom" as const, label: "Pick Custom Units" },
                ].map((opt) => (
                  <button
                    key={opt.id}
                    type="button"
                    onClick={() => setScopeKind(opt.id)}
                    className={`px-3 py-1.5 rounded-lg text-[12.5px] font-medium border ${
                      scopeKind === opt.id
                        ? "bg-[#1A2433] text-white border-[#1A2433]"
                        : "bg-white text-[#565D67] border-[#E7E4DC] hover:bg-[#F5F3EE]"
                    }`}
                  >
                    {opt.label}
                  </button>
                ))}
              </div>

              {scopeKind === "preset" && (
                <div className="grid sm:grid-cols-3 gap-2">
                  {TERM_PRESETS.map((p) => {
                    const active = presetId === p.id;
                    return (
                      <button
                        key={p.id}
                        type="button"
                        onClick={() => setPresetId(p.id)}
                        className={`text-left p-3 rounded-xl border transition-colors ${
                          active
                            ? "bg-[#F5F3EE] border-[#1A2433]"
                            : "bg-white border-[#E7E4DC] hover:bg-[#FAF9F6]"
                        }`}
                      >
                        <div className="text-[13px] font-semibold text-[#1A1D21]">
                          {p.label}
                        </div>
                        <div className="text-[11px] text-[#6B7280] mt-0.5 leading-snug">
                          {p.description}
                        </div>
                      </button>
                    );
                  })}
                </div>
              )}

              {scopeKind === "completed" && (
                <div className="p-3.5 rounded-xl bg-[#FAF9F6] border border-[#E7E4DC] text-[13px] text-[#565D67]">
                  {coveredUnits.length === 0 ? (
                    <span>
                      No units marked completed in {SUBJECTS[subject].name} yet. Mark units completed in{" "}
                      <Link href={`/syllabus?subject=${subject}`} className="text-[#274C77] underline">
                        Syllabus &amp; Units
                      </Link>
                      .
                    </span>
                  ) : (
                    <span>
                      Including{" "}
                      <strong className="text-[#1A1D21]">
                        {coveredUnits.map((u) => `U${u.unitNumber}`).join(", ")}
                      </strong>{" "}
                      from {SUBJECTS[subject].name}.
                    </span>
                  )}
                </div>
              )}

              {scopeKind === "custom" && (
                <div className="grid sm:grid-cols-2 gap-2 max-h-60 overflow-y-auto pr-1">
                  {subjectUnits.map((u) => {
                    const checked = customUnitIds.includes(u.id);
                    return (
                      <button
                        key={u.id}
                        type="button"
                        onClick={() => toggleCustomUnit(u.id)}
                        className={`text-left px-3 py-2 rounded-lg border text-[12.5px] flex items-center gap-2 ${
                          checked
                            ? "bg-[#EDF7F5] border-[#0F766E] text-[#0D5C56] font-medium"
                            : "bg-white border-[#E7E4DC] text-[#565D67]"
                        }`}
                      >
                        <CheckCircle2
                          className={`w-3.5 h-3.5 shrink-0 ${
                            checked ? "text-[#0F766E]" : "text-[#D5D0C5]"
                          }`}
                        />
                        <span className="truncate">
                          U{u.unitNumber}: {u.title}
                        </span>
                      </button>
                    );
                  })}
                </div>
              )}
            </div>

            {/* Step 3: Format & Mode */}
            <div className="grid sm:grid-cols-3 gap-4">
              <div>
                <span className="block text-[12px] font-semibold uppercase tracking-wider text-[#565D67] mb-2">
                  3. Paper Format
                </span>
                <select
                  value={paperFormat}
                  onChange={(e) =>
                    setPaperFormat(e.target.value as "mixed" | "mcq" | "structured")
                  }
                  className="w-full px-3 py-2 rounded-lg border border-[#D5D0C5] bg-white text-[13px]"
                >
                  <option value="mixed">Mixed (MCQs + Structured)</option>
                  <option value="mcq">Part I MCQs only</option>
                  <option value="structured">Part II Structured / Essay</option>
                </select>
              </div>

              <div>
                <span className="block text-[12px] font-semibold uppercase tracking-wider text-[#565D67] mb-2">
                  4. Mode
                </span>
                <select
                  value={mode}
                  onChange={(e) => setMode(e.target.value as QuizMode)}
                  className="w-full px-3 py-2 rounded-lg border border-[#D5D0C5] bg-white text-[13px]"
                >
                  <option value="tutor">Tutor (Hints + Instant Steps)</option>
                  <option value="exam">Exam (Timed + End Review)</option>
                </select>
              </div>

              <div>
                <span className="block text-[12px] font-semibold uppercase tracking-wider text-[#565D67] mb-2">
                  5. Questions
                </span>
                <select
                  value={questionCount}
                  onChange={(e) => setQuestionCount(Number(e.target.value))}
                  className="w-full px-3 py-2 rounded-lg border border-[#D5D0C5] bg-white text-[13px]"
                >
                  <option value={3}>3 questions (Quick)</option>
                  <option value={5}>5 questions (Drill)</option>
                  <option value={8}>8 questions (Mini Term Test)</option>
                </select>
              </div>
            </div>

            {buildError && (
              <div className="p-3 rounded-lg bg-[#FEF2F2] border border-[#FECACA] text-[12.5px] text-[#B91C1C]">
                {buildError}
              </div>
            )}

            <button
              type="button"
              onClick={handleBuildTermTest}
              disabled={building}
              className="w-full inline-flex items-center justify-center gap-2 px-4 py-3 rounded-xl bg-[#1A2433] text-white text-[14px] font-semibold hover:bg-[#243247] transition-colors disabled:opacity-60"
            >
              {building ? (
                <>
                  <Loader2 className="w-4 h-4 animate-spin" />
                  Building Term Test Paper...
                </>
              ) : (
                <>
                  <ClipboardCheck className="w-4 h-4" />
                  Start Term Test Practice
                </>
              )}
            </button>
          </div>

          {/* Right summary card */}
          <aside className="lg:col-span-4 paper-card p-5 space-y-4">
            <h2 className="text-[14px] font-semibold text-[#1A1D21]">
              Paper Blueprint Preview
            </h2>
            <dl className="space-y-2.5 text-[13px]">
              <div className="flex justify-between gap-2 pb-2 border-b border-[#EFECE5]">
                <dt className="text-[#565D67]">Units Included</dt>
                <dd className="font-mono font-semibold">{coveredUnits.length}</dd>
              </div>
              <div className="flex justify-between gap-2 pb-2 border-b border-[#EFECE5]">
                <dt className="text-[#565D67]">Ready in Bank</dt>
                <dd className="font-mono font-semibold">
                  {matchingBankQuestions.length} Qs
                </dd>
              </div>
              <div className="flex justify-between gap-2 pb-2 border-b border-[#EFECE5]">
                <dt className="text-[#565D67]">Study Mode</dt>
                <dd className="font-medium">
                  {mode === "tutor" ? "Tutor (Step-by-step)" : "Timed Exam"}
                </dd>
              </div>
            </dl>
            <div className="flex flex-wrap gap-1.5">
              {coveredUnits.map((u) => (
                <span
                  key={u.id}
                  className="px-2 py-0.5 rounded bg-[#F3F1EC] text-[11px] font-medium text-[#565D67]"
                >
                  U{u.unitNumber}: {u.title}
                </span>
              ))}
            </div>
            <p className="text-[12px] text-[#7C828C] leading-relaxed">
              Every question includes a step-by-step <strong>How to Solve</strong> explanation and Resource Book concept tag so you learn the method, not just the answer.
            </p>
          </aside>
        </div>
      )}

      {/* TAB 2: UNIT UNLOCKED SETS */}
      {tab === "unlock" && (
        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {unlockedUnitsAll.length === 0 ? (
            <div className="paper-card p-6 col-span-full text-center text-[14px] text-[#565D67]">
              Complete any unit in{" "}
              <Link href="/syllabus" className="text-[#274C77] underline">
                Syllabus &amp; Units
              </Link>{" "}
              to unlock its Past A/L and AI Exam sets.
            </div>
          ) : (
            unlockedUnitsAll.map((unit) => {
              const sub = SUBJECTS[unit.subject];
              const qs = state.questions.filter((q) => q.unitId === unit.id);
              const pastCount = qs.filter((q) => q.sourceType === "past_paper").length;
              return (
                <div key={unit.id} className="paper-card p-5 flex flex-col justify-between gap-4">
                  <div>
                    <div className="flex items-center justify-between">
                      <span
                        className="text-[11px] font-semibold px-2 py-0.5 rounded"
                        style={{ backgroundColor: sub.badgeBg, color: sub.accentText }}
                      >
                        {sub.shortName} · U{unit.unitNumber}
                      </span>
                      <Unlock className="w-4 h-4 text-[#0F766E]" />
                    </div>
                    <h3 className="font-serif text-[19px] font-medium text-[#1A1D21] mt-2.5 leading-snug">
                      {unit.title}
                    </h3>
                    <p className="text-[12.5px] text-[#565D67] mt-1">
                      {qs.length} questions ready ({pastCount} Past A/L)
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => {
                      if (qs.length === 0) return;
                      const session = createQuizSession({
                        title: `Unlocked · U${unit.unitNumber} ${unit.title}`,
                        kind: "unit_unlock",
                        mode: "tutor",
                        subject: unit.subject,
                        unitIds: [unit.id],
                        questions: qs,
                        totalMarks: qs.reduce((s, q) => s + q.marks, 0),
                      });
                      router.push(`/practice/quiz/${session.id}`);
                    }}
                    disabled={qs.length === 0}
                    className="w-full inline-flex items-center justify-center gap-1.5 px-3 py-2 rounded-lg bg-[#0F766E] text-white text-[13px] font-semibold hover:bg-[#0D5C56] disabled:opacity-50"
                  >
                    <Sparkles className="w-3.5 h-3.5" />
                    Practice Unit Set
                  </button>
                </div>
              );
            })
          )}
        </div>
      )}

      {/* TAB 3: DAILY NOTE QUIZZES */}
      {tab === "daily" && (
        <div className="space-y-3">
          {dailyQuizzes.length === 0 ? (
            <div className="paper-card p-6 text-center space-y-2">
              <p className="text-[14px] text-[#565D67]">
                No daily note quizzes generated yet.
              </p>
              <Link
                href="/submit"
                className="inline-flex items-center gap-1.5 text-[13px] font-semibold text-[#274C77] hover:underline"
              >
                Submit today&apos;s class work to generate one <ArrowRight className="w-3.5 h-3.5" />
              </Link>
            </div>
          ) : (
            dailyQuizzes.map((quiz) => (
              <Link
                key={quiz.id}
                href={`/practice/quiz/${quiz.id}`}
                className="paper-card paper-card-hover p-4 flex items-center justify-between gap-4"
              >
                <div className="min-w-0">
                  <div className="flex items-center gap-2 text-[11.5px] text-[#7C828C]">
                    <span
                      className="px-2 py-0.5 rounded font-semibold"
                      style={{
                        backgroundColor: SUBJECTS[quiz.subject].badgeBg,
                        color: SUBJECTS[quiz.subject].accentText,
                      }}
                    >
                      {SUBJECTS[quiz.subject].shortName}
                    </span>
                    <span className="inline-flex items-center gap-1">
                      <Clock className="w-3 h-3" />
                      {quiz.questions.length} Qs
                    </span>
                  </div>
                  <div className="text-[15px] font-semibold text-[#1A1D21] mt-1 truncate">
                    {quiz.title}
                  </div>
                </div>
                <span className="font-mono text-[13px] font-semibold text-[#565D67] shrink-0">
                  {quiz.completedAt ? `${quiz.score}/${quiz.totalMarks}` : "Start →"}
                </span>
              </Link>
            ))
          )}
        </div>
      )}
    </div>
  );
}

export default function PracticePage() {
  return (
    <Suspense fallback={<div className="text-[14px] text-[#565D67]">Loading practice hub...</div>}>
      <PracticeInner />
    </Suspense>
  );
}
