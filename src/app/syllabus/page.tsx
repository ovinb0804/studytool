"use client";

import React, { Suspense, useMemo, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import {
  BookOpen,
  CheckCircle2,
  Circle,
  Loader2,
  Lock,
  Save,
  Sparkles,
  Unlock,
} from "lucide-react";
import { useStudy } from "@/components/StudyContext";
import { MathMarkdown } from "@/components/MathMarkdown";
import { SUBJECT_LIST, SUBJECTS } from "@/lib/subjects";
import { getUnitsBySubject } from "@/data/syllabus";
import type { Question, SubjectId, UnitStatus } from "@/lib/types";

function SyllabusInner() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const initialSubject = searchParams.get("subject");
  const validInitial: SubjectId =
    initialSubject === "physics" ||
    initialSubject === "chemistry" ||
    initialSubject === "combined_maths"
      ? initialSubject
      : "physics";

  const {
    state,
    setUnitStatus,
    saveCustomResourceText,
    addQuestions,
    createQuizSession,
  } = useStudy();

  const [subject, setSubject] = useState<SubjectId>(validInitial);
  const [gradeFilter, setGradeFilter] = useState<"all" | "12" | "13">("all");
  const [selectedUnitId, setSelectedUnitId] = useState<string>(
    getUnitsBySubject(validInitial)[0]?.id ?? ""
  );
  const [resourceDraft, setResourceDraft] = useState<string>("");
  const [editingResource, setEditingResource] = useState(false);
  const [savedToast, setSavedToast] = useState(false);
  const [generatingExam, setGeneratingExam] = useState(false);
  const [genMessage, setGenMessage] = useState<string | null>(null);

  const units = useMemo(() => {
    const all = getUnitsBySubject(subject);
    if (gradeFilter === "all") return all;
    return all.filter((u) => String(u.grade) === gradeFilter);
  }, [subject, gradeFilter]);

  const selectedUnit = useMemo(
    () => units.find((u) => u.id === selectedUnitId) ?? units[0],
    [units, selectedUnitId]
  );

  const sub = SUBJECTS[subject];
  const selectedStatus: UnitStatus = selectedUnit
    ? state.unitProgress[selectedUnit.id] ?? "not_started"
    : "not_started";
  const isUnlocked = selectedStatus === "completed";

  const unitQuestions = useMemo(
    () =>
      selectedUnit
        ? state.questions.filter((q) => q.unitId === selectedUnit.id)
        : [],
    [state.questions, selectedUnit]
  );
  const pastPaperQs = unitQuestions.filter((q) => q.sourceType === "past_paper");
  const aiUnitQs = unitQuestions.filter((q) => q.sourceType !== "past_paper");

  const unitSubmissions = useMemo(
    () =>
      selectedUnit
        ? state.submissions.filter((s) => s.unitId === selectedUnit.id)
        : [],
    [state.submissions, selectedUnit]
  );

  function handleSelectSubject(next: SubjectId) {
    setSubject(next);
    setGradeFilter("all");
    setSelectedUnitId(getUnitsBySubject(next)[0]?.id ?? "");
    setEditingResource(false);
    setGenMessage(null);
  }

  function handleSelectUnit(id: string) {
    setSelectedUnitId(id);
    setEditingResource(false);
    setGenMessage(null);
  }

  function handleStartPastPaperQuiz() {
    if (!selectedUnit || pastPaperQs.length === 0) return;
    const quiz = createQuizSession({
      title: `Past A/L Set · U${selectedUnit.unitNumber} ${selectedUnit.title}`,
      kind: "unit_unlock",
      mode: "tutor",
      subject: selectedUnit.subject,
      unitIds: [selectedUnit.id],
      questions: pastPaperQs,
      totalMarks: pastPaperQs.reduce((s, q) => s + q.marks, 0),
    });
    router.push(`/practice/quiz/${quiz.id}`);
  }

  async function handleGenerateUnitExam() {
    if (!selectedUnit) return;
    setGeneratingExam(true);
    setGenMessage(null);

    try {
      const customCtx = state.customResourceText[selectedUnit.id] ?? "";
      const res = await fetch("/api/generate-quiz", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          subject: selectedUnit.subject,
          purpose: "unit_unlock",
          title: `Unit ${selectedUnit.unitNumber}: ${selectedUnit.title}`,
          units: [
            {
              id: selectedUnit.id,
              title: selectedUnit.title,
              resourceBookContext: [
                selectedUnit.resourceBookSummary,
                selectedUnit.learningOutcomes.join(" "),
                selectedUnit.keyFormulas.join(" ; "),
                customCtx.slice(0, 6000),
              ]
                .filter(Boolean)
                .join("\n"),
              questionStyles: selectedUnit.questionStyles,
            },
          ],
          count: 4,
          paperFormat: "mixed",
        }),
      });

      const json = (await res.json()) as {
        questions?: Omit<Question, "id">[];
        fallbackNotice?: string;
        error?: string;
      };

      if (!res.ok) throw new Error(json.error || "Could not generate questions.");

      const newQs = json.questions ?? [];
      let pool: Question[] = [];
      if (newQs.length > 0) {
        pool = addQuestions(newQs);
      } else {
        pool = unitQuestions;
      }

      if (pool.length === 0) {
        setGenMessage("No questions available yet. Configure GEMINI_API_KEY in .env.local to generate fresh questions.");
        return;
      }

      const quiz = createQuizSession({
        title: `AI Unit Exam · U${selectedUnit.unitNumber} ${selectedUnit.title}`,
        kind: "unit_unlock",
        mode: "tutor",
        subject: selectedUnit.subject,
        unitIds: [selectedUnit.id],
        questions: pool,
        totalMarks: pool.reduce((s, q) => s + q.marks, 0),
      });
      router.push(`/practice/quiz/${quiz.id}`);
    } catch (err) {
      setGenMessage(err instanceof Error ? err.message : "Failed to generate exam.");
    } finally {
      setGeneratingExam(false);
    }
  }

  return (
    <div className="space-y-6">
      <header className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <p className="text-[12.5px] font-medium text-[var(--ink-muted)] uppercase tracking-wide">
            Pre-Seeded NIE Syllabus · English Medium
          </p>
          <h1 className="font-serif text-[32px] leading-[1.15] tracking-tight text-[var(--ink-primary)] mt-1">
            Syllabus &amp; Units
          </h1>
          <p className="text-[14px] text-[var(--ink-secondary)] mt-1.5 max-w-2xl">
            Mark a unit <strong>Completed</strong> to unlock its Past A/L paper questions and style-matched AI Unit Exam grounded in the NIE Resource Book.
          </p>
        </div>

        {/* Subject switcher */}
        <div className="flex flex-wrap gap-1.5 bg-[var(--bg-muted)] p-1 rounded-xl border border-[var(--border-subtle)]">
          {SUBJECT_LIST.map((id) => {
            const active = subject === id;
            return (
              <button
                key={id}
                type="button"
                onClick={() => handleSelectSubject(id)}
                className={`px-3 py-1.5 rounded-lg text-[12.5px] font-semibold transition-colors ${
                  active
                    ? "bg-[var(--bg-surface)] text-[var(--ink-primary)] shadow-[0_1px_2px_rgba(26,29,33,0.08)]"
                    : "text-[var(--ink-secondary)] hover:text-[var(--ink-primary)]"
                }`}
              >
                {SUBJECTS[id].shortName}
              </button>
            );
          })}
        </div>
      </header>

      {/* Grade Filter & Exam Structure Summary */}
      <div className="paper-card px-4 py-3 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div className="flex items-center gap-2">
          <span className="text-[12px] font-medium text-[var(--ink-muted)]">Filter:</span>
          {(["all", "12", "13"] as const).map((g) => (
            <button
              key={g}
              type="button"
              onClick={() => setGradeFilter(g)}
              className={`px-2.5 py-1 rounded-lg text-[12px] font-medium ${
                gradeFilter === g
                  ? "bg-[var(--btn-primary-bg)] text-[var(--btn-primary-ink)]"
                  : "bg-[var(--bg-muted)] text-[var(--ink-secondary)] hover:text-[var(--ink-primary)]"
              }`}
            >
              {g === "all" ? "All Grades" : `Grade ${g}`}
            </button>
          ))}
        </div>
        <div className="text-[12px] text-[var(--ink-secondary)]">
          <strong style={{ color: sub.accentText }}>{sub.name}:</strong>{" "}
          {sub.paperStructure}
        </div>
      </div>

      <div className="grid lg:grid-cols-12 gap-5 items-start">
        {/* Unit List */}
        <div className="lg:col-span-5 space-y-2">
          {units.map((unit) => {
            const status = state.unitProgress[unit.id] ?? "not_started";
            const active = selectedUnit?.id === unit.id;
            const hasCustomRb = Boolean(state.customResourceText[unit.id]?.trim());

            return (
              <button
                key={unit.id}
                type="button"
                onClick={() => handleSelectUnit(unit.id)}
                className={`w-full text-left p-3.5 rounded-xl border transition-all ${
                  active
                    ? "bg-[var(--bg-surface)] border-[var(--ink-primary)] shadow-[0_2px_8px_rgba(26,29,33,0.06)]"
                    : "bg-[var(--bg-surface)] border-[var(--border-subtle)] hover:border-[var(--border-strong)]"
                }`}
              >
                <div className="flex items-start justify-between gap-2">
                  <div className="flex items-start gap-2.5 min-w-0">
                    {status === "completed" ? (
                      <CheckCircle2
                        className="w-4 h-4 mt-0.5 shrink-0"
                        style={{ color: sub.accent }}
                      />
                    ) : status === "in_progress" ? (
                      <Circle
                        className="w-4 h-4 mt-0.5 shrink-0 fill-[var(--accent-chemistry-soft)]"
                        style={{ color: "var(--accent-chemistry)" }}
                      />
                    ) : (
                      <Circle className="w-4 h-4 mt-0.5 shrink-0 text-[var(--border-strong)]" />
                    )}
                    <div className="min-w-0">
                      <div className="flex flex-wrap items-center gap-1.5 text-[11px] text-[var(--ink-muted)]">
                        <span className="font-mono">
                          U{String(unit.unitNumber).padStart(2, "0")}
                        </span>
                        {unit.paperPart && (
                          <span
                            className="px-1.5 py-0.2 rounded font-semibold"
                            style={{
                              backgroundColor: sub.badgeBg,
                              color: sub.accentText,
                            }}
                          >
                            {unit.paperPart}
                          </span>
                        )}
                        <span>
                          G{unit.grade} · {unit.termLabel} · {unit.periods}p
                        </span>
                      </div>
                      <div className="text-[13.5px] font-semibold text-[var(--ink-primary)] mt-0.5 leading-snug">
                        {unit.title}
                      </div>
                    </div>
                  </div>
                  <div className="flex items-center gap-1.5 shrink-0">
                    {hasCustomRb && (
                      <span
                        title="Custom Resource Book excerpt attached"
                        className="w-2 h-2 rounded-full bg-[var(--accent-physics)]"
                      />
                    )}
                    {status === "completed" ? (
                      <Unlock className="w-3.5 h-3.5 text-[var(--accent-physics)]" />
                    ) : (
                      <Lock className="w-3.5 h-3.5 text-[var(--border-strong)]" />
                    )}
                  </div>
                </div>
              </button>
            );
          })}
        </div>

        {/* Unit Detail Panel */}
        {selectedUnit && (
          <div className="lg:col-span-7 paper-card p-5 sm:p-6 space-y-6 lg:sticky lg:top-6">
            <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-4 pb-5 border-b border-[var(--border-soft)]">
              <div>
                <div className="flex flex-wrap items-center gap-2 text-[12px] text-[var(--ink-muted)]">
                  <span
                    className="px-2 py-0.5 rounded-md font-semibold"
                    style={{ backgroundColor: sub.badgeBg, color: sub.accentText }}
                  >
                    Unit {selectedUnit.unitNumber}
                    {selectedUnit.paperPart ? ` · ${selectedUnit.paperPart}` : ""}
                  </span>
                  <span>
                    Grade {selectedUnit.grade} {selectedUnit.termLabel}
                  </span>
                  <span className="font-mono">{selectedUnit.competencyCode}</span>
                  <span>{selectedUnit.periods} periods</span>
                </div>
                <h2 className="font-serif text-[26px] font-medium text-[var(--ink-primary)] mt-2 leading-tight">
                  {selectedUnit.title}
                </h2>
              </div>

              <div className="flex items-center gap-1.5 shrink-0">
                {(["not_started", "in_progress", "completed"] as UnitStatus[]).map(
                  (st) => {
                    const active = selectedStatus === st;
                    return (
                      <button
                        key={st}
                        type="button"
                        onClick={() => setUnitStatus(selectedUnit.id, st)}
                        className={`px-2.5 py-1.5 rounded-lg text-[11.5px] font-semibold border transition-colors ${
                          active
                            ? st === "completed"
                              ? "bg-[var(--accent-physics)] border-[var(--accent-physics)] text-white"
                              : "bg-[var(--btn-primary-bg)] border-[var(--btn-primary-bg)] text-[var(--btn-primary-ink)]"
                            : "bg-[var(--bg-surface)] border-[var(--border-subtle)] text-[var(--ink-secondary)] hover:bg-[var(--bg-hover)]"
                        }`}
                      >
                        {st === "not_started"
                          ? "Todo"
                          : st === "in_progress"
                          ? "Studying"
                          : "Completed"}
                      </button>
                    );
                  }
                )}
              </div>
            </div>

            {/* Unit Unlock Box */}
            <section
              className={`rounded-xl p-4 border ${
                isUnlocked
                  ? "bg-[var(--accent-physics-soft)] border-[var(--accent-physics-border)]"
                  : "bg-[var(--bg-canvas)] border-[var(--border-subtle)]"
              }`}
            >
              <div className="flex items-center justify-between gap-2 mb-2">
                <div className="flex items-center gap-2 font-semibold text-[14px]">
                  {isUnlocked ? (
                    <>
                      <Unlock className="w-4 h-4 text-[var(--accent-physics)]" />
                      <span className="text-[var(--accent-physics-ink)]">
                        Unit Unlocked — Past A/L &amp; AI Unit Exam Ready
                      </span>
                    </>
                  ) : (
                    <>
                      <Lock className="w-4 h-4 text-[var(--ink-muted)]" />
                      <span className="text-[var(--ink-secondary)]">
                        Mark unit Completed to unlock Past A/L &amp; AI Unit Exam
                      </span>
                    </>
                  )}
                </div>
              </div>

              <p className="text-[12.5px] text-[var(--ink-secondary)] mb-3">
                Question styles for this unit:{" "}
                <strong>{selectedUnit.questionStyles.join(" · ")}</strong>
              </p>

              <div className="flex flex-wrap gap-2.5">
                <button
                  type="button"
                  disabled={!isUnlocked || pastPaperQs.length === 0}
                  onClick={handleStartPastPaperQuiz}
                  className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg border border-[var(--border-strong)] bg-[var(--bg-surface)] text-[13px] font-semibold text-[var(--ink-primary)] hover:bg-[var(--bg-hover)] disabled:opacity-50"
                >
                  <BookOpen className="w-4 h-4" />
                  Past A/L Questions ({pastPaperQs.length})
                </button>

                <button
                  type="button"
                  disabled={!isUnlocked || generatingExam}
                  onClick={handleGenerateUnitExam}
                  className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-[var(--accent-physics)] text-white text-[13px] font-semibold hover:opacity-90 disabled:opacity-50"
                >
                  {generatingExam ? (
                    <Loader2 className="w-4 h-4 animate-spin" />
                  ) : (
                    <Sparkles className="w-4 h-4" />
                  )}
                  Generate AI Unit Exam ({aiUnitQs.length > 0 ? `${aiUnitQs.length} saved + AI` : "AI"})
                </button>
              </div>
              {genMessage && (
                <p className="mt-2.5 text-[12px] text-[var(--accent-chemistry-ink)]">{genMessage}</p>
              )}
            </section>

            {/* Pre-seeded Resource Book Context */}
            <section className="space-y-2.5">
              <div className="flex items-center justify-between">
                <h3 className="text-[12.5px] font-semibold uppercase tracking-wider text-[var(--ink-secondary)]">
                  NIE Resource Book Context
                </h3>
                <button
                  type="button"
                  onClick={() => {
                    setResourceDraft(state.customResourceText[selectedUnit.id] ?? "");
                    setEditingResource((v) => !v);
                    setSavedToast(false);
                  }}
                  className="text-[12px] font-medium text-[var(--accent-maths)] hover:underline"
                >
                  {editingResource ? "Cancel" : "Add / Edit Full Excerpt"}
                </button>
              </div>

              <div className="p-4 rounded-xl bg-[var(--bg-canvas)] border border-[var(--border-subtle)] space-y-3">
                <MathMarkdown content={selectedUnit.resourceBookSummary} />

                {state.customResourceText[selectedUnit.id] && !editingResource && (
                  <div className="pt-2.5 border-t border-[var(--border-subtle)] text-[12px] text-[var(--accent-physics-ink)]">
                    + {state.customResourceText[selectedUnit.id].length.toLocaleString()} characters of your custom Resource Book excerpt attached for AI grounding.
                  </div>
                )}

                {editingResource && (
                  <div className="space-y-2.5 pt-2">
                    <textarea
                      rows={5}
                      value={resourceDraft}
                      onChange={(e) => setResourceDraft(e.target.value)}
                      placeholder="Paste definitions, theorems, or extracted text from the official NIE Resource Book PDF for this unit..."
                      className="w-full px-3 py-2 rounded-lg border border-[var(--border-strong)] bg-[var(--bg-surface)] text-[12.5px] font-mono text-[var(--ink-primary)]"
                    />
                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        onClick={() => {
                          saveCustomResourceText(selectedUnit.id, resourceDraft);
                          setEditingResource(false);
                          setSavedToast(true);
                        }}
                        className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[var(--btn-primary-bg)] text-[var(--btn-primary-ink)] text-[12.5px] font-medium"
                      >
                        <Save className="w-3.5 h-3.5" />
                        Save Context
                      </button>
                      {savedToast && (
                        <span className="text-[12px] text-[var(--accent-physics-ink)]">Saved!</span>
                      )}
                    </div>
                  </div>
                )}
              </div>
            </section>

            {/* Key Formulas */}
            {selectedUnit.keyFormulas.length > 0 && (
              <section className="space-y-2">
                <h3 className="text-[12.5px] font-semibold uppercase tracking-wider text-[var(--ink-secondary)]">
                  Key Equations &amp; Relations
                </h3>
                <div className="space-y-2">
                  {selectedUnit.keyFormulas.map((formula, idx) => (
                    <div
                      key={idx}
                      className="px-3.5 py-2.5 rounded-xl bg-[var(--bg-surface)] border border-[var(--border-subtle)] overflow-x-auto"
                    >
                      <MathMarkdown content={`$$${formula}$$`} />
                    </div>
                  ))}
                </div>
              </section>
            )}

            {/* Learning Outcomes */}
            <section className="space-y-2">
              <h3 className="text-[12.5px] font-semibold uppercase tracking-wider text-[var(--ink-secondary)]">
                Official Learning Outcomes
              </h3>
              <ul className="space-y-1.5 text-[13px] text-[var(--ink-secondary)] list-disc list-inside leading-relaxed">
                {selectedUnit.learningOutcomes.map((lo, idx) => (
                  <li key={idx}>{lo}</li>
                ))}
              </ul>
            </section>

            {/* Linked Class Submissions */}
            {unitSubmissions.length > 0 && (
              <section className="space-y-2 pt-3 border-t border-[var(--border-soft)]">
                <h3 className="text-[12.5px] font-semibold uppercase tracking-wider text-[var(--ink-secondary)]">
                  Your Submitted Notes ({unitSubmissions.length})
                </h3>
                <div className="space-y-2">
                  {unitSubmissions.map((s) => (
                    <div
                      key={s.id}
                      className="p-3 rounded-lg bg-[var(--bg-canvas)] border border-[var(--border-subtle)] flex items-center justify-between gap-2 text-[13px]"
                    >
                      <span className="font-medium text-[var(--ink-primary)] truncate">
                        {s.title}
                      </span>
                      <span className="text-[11.5px] text-[var(--ink-muted)] font-mono shrink-0">
                        {s.submittedAt.slice(0, 10)}
                      </span>
                    </div>
                  ))}
                </div>
              </section>
            )}
          </div>
        )}
      </div>
    </div>
  );
}

export default function SyllabusPage() {
  return (
    <Suspense fallback={<div className="text-[14px] text-[var(--ink-secondary)]">Loading syllabus...</div>}>
      <SyllabusInner />
    </Suspense>
  );
}
