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
          <p className="text-[12.5px] font-medium text-[#7C828C] uppercase tracking-wide">
            Pre-Seeded NIE Syllabus · English Medium
          </p>
          <h1 className="font-serif text-[32px] leading-[1.15] tracking-tight text-[#1A1D21] mt-1">
            Syllabus &amp; Units
          </h1>
          <p className="text-[14px] text-[#565D67] mt-1.5 max-w-2xl">
            Mark a unit <strong>Completed</strong> to unlock its Past A/L paper questions and style-matched AI Unit Exam grounded in the NIE Resource Book.
          </p>
        </div>

        {/* Subject switcher */}
        <div className="flex flex-wrap gap-1.5 bg-[#F3F1EC] p-1 rounded-xl border border-[#E7E4DC]">
          {SUBJECT_LIST.map((id) => {
            const active = subject === id;
            return (
              <button
                key={id}
                type="button"
                onClick={() => handleSelectSubject(id)}
                className={`px-3 py-1.5 rounded-lg text-[12.5px] font-semibold transition-colors ${
                  active
                    ? "bg-white text-[#1A1D21] shadow-[0_1px_2px_rgba(26,29,33,0.08)]"
                    : "text-[#565D67] hover:text-[#1A1D21]"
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
          <span className="text-[12px] font-medium text-[#7C828C]">Filter:</span>
          {(["all", "12", "13"] as const).map((g) => (
            <button
              key={g}
              type="button"
              onClick={() => setGradeFilter(g)}
              className={`px-2.5 py-1 rounded-lg text-[12px] font-medium ${
                gradeFilter === g
                  ? "bg-[#1A2433] text-white"
                  : "bg-[#F3F1EC] text-[#565D67] hover:text-[#1A1D21]"
              }`}
            >
              {g === "all" ? "All Grades" : `Grade ${g}`}
            </button>
          ))}
        </div>
        <div className="text-[12px] text-[#565D67]">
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
                    ? "bg-white border-[#1A2433] shadow-[0_2px_8px_rgba(26,29,33,0.06)]"
                    : "bg-white border-[#E7E4DC] hover:border-[#D5D0C5]"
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
                        className="w-4 h-4 mt-0.5 shrink-0 fill-[#FCF4EB]"
                        style={{ color: "#B45309" }}
                      />
                    ) : (
                      <Circle className="w-4 h-4 mt-0.5 shrink-0 text-[#C9C4B9]" />
                    )}
                    <div className="min-w-0">
                      <div className="flex flex-wrap items-center gap-1.5 text-[11px] text-[#7C828C]">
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
                      <div className="text-[13.5px] font-semibold text-[#1A1D21] mt-0.5 leading-snug">
                        {unit.title}
                      </div>
                    </div>
                  </div>
                  <div className="flex items-center gap-1.5 shrink-0">
                    {hasCustomRb && (
                      <span
                        title="Custom Resource Book excerpt attached"
                        className="w-2 h-2 rounded-full bg-[#0F766E]"
                      />
                    )}
                    {status === "completed" ? (
                      <Unlock className="w-3.5 h-3.5 text-[#0F766E]" />
                    ) : (
                      <Lock className="w-3.5 h-3.5 text-[#C9C4B9]" />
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
            <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-4 pb-5 border-b border-[#EFECE5]">
              <div>
                <div className="flex flex-wrap items-center gap-2 text-[12px] text-[#7C828C]">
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
                <h2 className="font-serif text-[26px] font-medium text-[#1A1D21] mt-2 leading-tight">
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
                              ? "bg-[#0F766E] border-[#0F766E] text-white"
                              : "bg-[#1A2433] border-[#1A2433] text-white"
                            : "bg-white border-[#E7E4DC] text-[#565D67] hover:bg-[#F5F3EE]"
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
                  ? "bg-[#F4FAF8] border-[#B9E1DA]"
                  : "bg-[#FAF9F6] border-[#E7E4DC]"
              }`}
            >
              <div className="flex items-center justify-between gap-2 mb-2">
                <div className="flex items-center gap-2 font-semibold text-[14px]">
                  {isUnlocked ? (
                    <>
                      <Unlock className="w-4 h-4 text-[#0F766E]" />
                      <span className="text-[#0D5C56]">
                        Unit Unlocked — Past A/L &amp; AI Unit Exam Ready
                      </span>
                    </>
                  ) : (
                    <>
                      <Lock className="w-4 h-4 text-[#7C828C]" />
                      <span className="text-[#565D67]">
                        Mark unit Completed to unlock Past A/L &amp; AI Unit Exam
                      </span>
                    </>
                  )}
                </div>
              </div>

              <p className="text-[12.5px] text-[#565D67] mb-3">
                Question styles for this unit:{" "}
                <strong>{selectedUnit.questionStyles.join(" · ")}</strong>
              </p>

              <div className="flex flex-wrap gap-2.5">
                <button
                  type="button"
                  disabled={!isUnlocked || pastPaperQs.length === 0}
                  onClick={handleStartPastPaperQuiz}
                  className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg border border-[#D5D0C5] bg-white text-[13px] font-semibold text-[#1A1D21] hover:bg-[#F5F3EE] disabled:opacity-50"
                >
                  <BookOpen className="w-4 h-4" />
                  Past A/L Questions ({pastPaperQs.length})
                </button>

                <button
                  type="button"
                  disabled={!isUnlocked || generatingExam}
                  onClick={handleGenerateUnitExam}
                  className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-[#0F766E] text-white text-[13px] font-semibold hover:bg-[#0D5C56] disabled:opacity-50"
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
                <p className="mt-2.5 text-[12px] text-[#8F4008]">{genMessage}</p>
              )}
            </section>

            {/* Pre-seeded Resource Book Context */}
            <section className="space-y-2.5">
              <div className="flex items-center justify-between">
                <h3 className="text-[12.5px] font-semibold uppercase tracking-wider text-[#565D67]">
                  NIE Resource Book Context
                </h3>
                <button
                  type="button"
                  onClick={() => {
                    setResourceDraft(state.customResourceText[selectedUnit.id] ?? "");
                    setEditingResource((v) => !v);
                    setSavedToast(false);
                  }}
                  className="text-[12px] font-medium text-[#274C77] hover:underline"
                >
                  {editingResource ? "Cancel" : "Add / Edit Full Excerpt"}
                </button>
              </div>

              <div className="p-4 rounded-xl bg-[#FAF9F6] border border-[#E7E4DC] space-y-3">
                <MathMarkdown content={selectedUnit.resourceBookSummary} />

                {state.customResourceText[selectedUnit.id] && !editingResource && (
                  <div className="pt-2.5 border-t border-[#E7E4DC] text-[12px] text-[#0D5C56]">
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
                      className="w-full px-3 py-2 rounded-lg border border-[#D5D0C5] bg-white text-[12.5px] font-mono text-[#1A1D21]"
                    />
                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        onClick={() => {
                          saveCustomResourceText(selectedUnit.id, resourceDraft);
                          setEditingResource(false);
                          setSavedToast(true);
                        }}
                        className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#1A2433] text-white text-[12.5px] font-medium"
                      >
                        <Save className="w-3.5 h-3.5" />
                        Save Context
                      </button>
                      {savedToast && (
                        <span className="text-[12px] text-[#0D5C56]">Saved!</span>
                      )}
                    </div>
                  </div>
                )}
              </div>
            </section>

            {/* Key Formulas */}
            {selectedUnit.keyFormulas.length > 0 && (
              <section className="space-y-2">
                <h3 className="text-[12.5px] font-semibold uppercase tracking-wider text-[#565D67]">
                  Key Equations &amp; Relations
                </h3>
                <div className="space-y-2">
                  {selectedUnit.keyFormulas.map((formula, idx) => (
                    <div
                      key={idx}
                      className="px-3.5 py-2.5 rounded-xl bg-white border border-[#E7E4DC] overflow-x-auto"
                    >
                      <MathMarkdown content={`$$${formula}$$`} />
                    </div>
                  ))}
                </div>
              </section>
            )}

            {/* Learning Outcomes */}
            <section className="space-y-2">
              <h3 className="text-[12.5px] font-semibold uppercase tracking-wider text-[#565D67]">
                Official Learning Outcomes
              </h3>
              <ul className="space-y-1.5 text-[13px] text-[#565D67] list-disc list-inside leading-relaxed">
                {selectedUnit.learningOutcomes.map((lo, idx) => (
                  <li key={idx}>{lo}</li>
                ))}
              </ul>
            </section>

            {/* Linked Class Submissions */}
            {unitSubmissions.length > 0 && (
              <section className="space-y-2 pt-3 border-t border-[#EFECE5]">
                <h3 className="text-[12.5px] font-semibold uppercase tracking-wider text-[#565D67]">
                  Your Submitted Notes ({unitSubmissions.length})
                </h3>
                <div className="space-y-2">
                  {unitSubmissions.map((s) => (
                    <div
                      key={s.id}
                      className="p-3 rounded-lg bg-[#FAF9F6] border border-[#E7E4DC] flex items-center justify-between gap-2 text-[13px]"
                    >
                      <span className="font-medium text-[#1A1D21] truncate">
                        {s.title}
                      </span>
                      <span className="text-[11.5px] text-[#7C828C] font-mono shrink-0">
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
    <Suspense fallback={<div className="text-[14px] text-[#565D67]">Loading syllabus...</div>}>
      <SyllabusInner />
    </Suspense>
  );
}
