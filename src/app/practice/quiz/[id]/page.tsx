"use client";

import React, { use, useEffect, useMemo, useState } from "react";
import Link from "next/link";
import {
  ArrowLeft,
  ArrowRight,
  CheckCircle2,
  Clock,
  Eye,
  Lightbulb,
  RotateCcw,
  XCircle,
} from "lucide-react";
import { useStudy } from "@/components/StudyContext";
import { MathMarkdown } from "@/components/MathMarkdown";
import { SUBJECTS } from "@/lib/subjects";
import { getUnitById } from "@/data/syllabus";

const OPTION_LETTERS = ["A", "B", "C", "D", "E"];

export default function QuizRunnerPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = use(params);
  const { getQuizById, updateQuizAnswer, completeQuiz, hydrated } = useStudy();

  const quiz = getQuizById(id);
  const [index, setIndex] = useState(0);
  const [showSummary, setShowSummary] = useState(false);
  const [nowTs, setNowTs] = useState<number>(() => Date.now());

  const hasTimer = Boolean(
    quiz && quiz.mode === "exam" && quiz.timeLimitMinutes && !quiz.completedAt && !showSummary
  );

  useEffect(() => {
    if (!hasTimer) return;
    const timer = window.setInterval(() => {
      setNowTs(Date.now());
    }, 1000);
    return () => window.clearInterval(timer);
  }, [hasTimer]);

  const secondsLeft = useMemo(() => {
    if (!quiz || quiz.mode !== "exam" || !quiz.timeLimitMinutes || quiz.completedAt) {
      return null;
    }
    const endTs = new Date(quiz.startedAt).getTime() + quiz.timeLimitMinutes * 60 * 1000;
    return Math.max(0, Math.floor((endTs - nowTs) / 1000));
  }, [quiz, nowTs]);

  const unitBreakdown = useMemo(() => {
    if (!quiz) return [];
    const map = new Map<string, { earned: number; total: number; count: number }>();
    for (const q of quiz.questions) {
      const curr = map.get(q.unitId) ?? { earned: 0, total: 0, count: 0 };
      const ans = quiz.answers[q.id];
      const earned =
        q.questionType === "mcq"
          ? ans?.selectedOptionIndex === q.correctOptionIndex
            ? q.marks
            : 0
          : ans?.selfScore ?? 0;
      map.set(q.unitId, {
        earned: curr.earned + earned,
        total: curr.total + q.marks,
        count: curr.count + 1,
      });
    }
    return Array.from(map.entries()).map(([unitId, stats]) => ({
      unit: getUnitById(unitId),
      unitId,
      ...stats,
      pct: stats.total > 0 ? Math.round((stats.earned / stats.total) * 100) : 0,
    }));
  }, [quiz]);

  if (!hydrated) {
    return <div className="text-[14px] text-[var(--ink-secondary)]">Loading quiz...</div>;
  }

  if (!quiz) {
    return (
      <div className="paper-card p-8 text-center space-y-3">
        <h1 className="font-serif text-2xl">Quiz not found</h1>
        <p className="text-[13.5px] text-[var(--ink-secondary)]">
          This quiz session may have been cleared from local browser storage.
        </p>
        <Link
          href="/practice"
          className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-[var(--btn-primary-bg)] text-[var(--btn-primary-ink)] text-[13px] font-medium"
        >
          Back to Practice &amp; Term Tests
        </Link>
      </div>
    );
  }

  const question = quiz.questions[index];
  const answer = quiz.answers[question.id] ?? {};
  const isSubmitted = Boolean(quiz.completedAt) || showSummary;
  const isTutor = quiz.mode === "tutor";
  const revealExplanation = isSubmitted || (isTutor && Boolean(answer.revealed));
  const sub = SUBJECTS[quiz.subject];
  const unit = getUnitById(question.unitId);

  function formatTimer(totalSec: number) {
    const m = Math.floor(totalSec / 60);
    const s = totalSec % 60;
    return `${String(m).padStart(2, "0")}:${String(s).padStart(2, "0")}`;
  }

  function handleFinish() {
    completeQuiz(quiz!.id);
    setShowSummary(true);
  }

  return (
    <div className="space-y-6 max-w-4xl mx-auto">
      {/* Top Bar */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <Link
            href="/practice"
            className="inline-flex items-center gap-1.5 text-[12.5px] font-medium text-[var(--ink-secondary)] hover:text-[var(--ink-primary)]"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            Practice Hub
          </Link>
          <h1 className="font-serif text-[26px] leading-tight text-[var(--ink-primary)] mt-1">
            {quiz.title}
          </h1>
        </div>

        <div className="flex items-center gap-2.5 shrink-0">
          <span
            className="px-2.5 py-1 rounded-lg text-[11.5px] font-semibold"
            style={{ backgroundColor: sub.badgeBg, color: sub.accentText }}
          >
            {quiz.mode === "tutor" ? "Tutor Mode" : "Exam Mode"}
          </span>
          {secondsLeft !== null && !isSubmitted && (
            <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-lg bg-[var(--bg-surface)] border border-[var(--border-subtle)] font-mono text-[13px] font-semibold text-[var(--ink-primary)]">
              <Clock className="w-3.5 h-3.5 text-[var(--accent-chemistry)]" />
              {formatTimer(secondsLeft)}
            </span>
          )}
        </div>
      </div>

      {/* Results & Weak Area Breakdown */}
      {isSubmitted && (
        <section className="paper-card p-6 space-y-5 border-[var(--accent-maths-border)] bg-[var(--accent-maths-soft)]">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div>
              <div className="text-[12px] font-semibold uppercase tracking-wider text-[var(--accent-maths)]">
                Session Summary
              </div>
              <div className="font-serif text-[32px] font-medium text-[var(--ink-primary)] leading-none mt-1">
                {quiz.score} / {quiz.totalMarks}{" "}
                <span className="text-[18px] text-[var(--ink-secondary)] font-sans">
                  (
                  {quiz.totalMarks > 0
                    ? Math.round((quiz.score / quiz.totalMarks) * 100)
                    : 0}
                  %)
                </span>
              </div>
            </div>
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => {
                  setShowSummary(false);
                  setIndex(0);
                }}
                className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl border border-[var(--border-strong)] bg-[var(--bg-surface)] text-[13px] font-medium hover:bg-[var(--bg-hover)]"
              >
                <RotateCcw className="w-3.5 h-3.5" />
                Review All Explanations
              </button>
              <Link
                href="/practice?tab=term"
                className="px-3.5 py-2 rounded-xl bg-[var(--btn-primary-bg)] text-[var(--btn-primary-ink)] text-[13px] font-medium"
              >
                New Term Test
              </Link>
            </div>
          </div>

          <div className="space-y-2.5 pt-3 border-t border-[var(--accent-maths-border)]">
            <h2 className="text-[12px] font-semibold uppercase tracking-wider text-[var(--ink-secondary)]">
              Unit-by-Unit Weak Area Breakdown
            </h2>
            <div className="grid sm:grid-cols-2 gap-2.5">
              {unitBreakdown.map((item) => (
                <div
                  key={item.unitId}
                  className="p-3 rounded-xl bg-[var(--bg-surface)] border border-[var(--border-subtle)] space-y-1.5"
                >
                  <div className="flex items-center justify-between gap-2 text-[12.5px]">
                    <span className="font-semibold text-[var(--ink-primary)] truncate">
                      {item.unit
                        ? `U${item.unit.unitNumber}: ${item.unit.title}`
                        : item.unitId}
                    </span>
                    <span className="font-mono font-semibold text-[var(--ink-secondary)] shrink-0">
                      {item.earned}/{item.total} ({item.pct}%)
                    </span>
                  </div>
                  <div className="h-1.5 w-full rounded-full bg-[var(--bg-hover)] overflow-hidden">
                    <div
                      className="h-full rounded-full"
                      style={{
                        width: `${item.pct}%`,
                        backgroundColor:
                          item.pct >= 75
                            ? "var(--accent-physics)"
                            : item.pct >= 45
                            ? "var(--accent-chemistry)"
                            : "var(--status-danger-ink)",
                      }}
                    />
                  </div>
                </div>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* Question Number Strip */}
      <div className="flex flex-wrap gap-1.5">
        {quiz.questions.map((q, idx) => {
          const ans = quiz.answers[q.id];
          const active = idx === index;
          const answered =
            q.questionType === "mcq"
              ? ans?.selectedOptionIndex !== undefined
              : ans?.revealed || Boolean(ans?.structuredResponse?.trim());
          return (
            <button
              key={q.id}
              type="button"
              onClick={() => setIndex(idx)}
              className={`w-9 h-9 rounded-lg font-mono text-[13px] font-semibold border transition-colors ${
                active
                  ? "bg-[var(--btn-primary-bg)] border-[var(--btn-primary-bg)] text-[var(--btn-primary-ink)]"
                  : answered
                  ? "bg-[var(--accent-physics-soft)] border-[var(--accent-physics-border)] text-[var(--accent-physics-ink)]"
                  : "bg-[var(--bg-surface)] border-[var(--border-subtle)] text-[var(--ink-secondary)] hover:bg-[var(--bg-hover)]"
              }`}
            >
              {idx + 1}
            </button>
          );
        })}
      </div>

      {/* Active Question Card */}
      <article className="paper-card p-5 sm:p-7 space-y-5">
        <div className="flex flex-wrap items-center justify-between gap-2 text-[12px] text-[var(--ink-muted)]">
          <div className="flex flex-wrap items-center gap-2">
            <span className="font-mono font-semibold text-[var(--ink-primary)]">
              Q{index + 1} of {quiz.questions.length}
            </span>
            <span className="px-2 py-0.5 rounded bg-[var(--bg-muted)] text-[var(--ink-secondary)] font-medium">
              {question.paperPart}
              {question.year ? ` · ${question.year} A/L` : ""}
            </span>
            {unit && (
              <span>
                U{unit.unitNumber}: {unit.title}
              </span>
            )}
          </div>
          <span className="font-mono font-semibold text-[var(--ink-secondary)]">
            {question.marks} mark{question.marks === 1 ? "" : "s"}
          </span>
        </div>

        <div className="pt-1">
          <MathMarkdown content={question.promptMd} className="text-[15.5px]" />
        </div>

        {/* MCQ 5-Option (Sri Lankan A/L Standard) */}
        {question.questionType === "mcq" && question.options && (
          <div className="space-y-2.5">
            {question.options.map((opt, optIdx) => {
              const selected = answer.selectedOptionIndex === optIdx;
              const isCorrectOpt = optIdx === question.correctOptionIndex;

              let styleClass =
                "bg-[var(--bg-surface)] border-[var(--border-subtle)] hover:border-[var(--border-strong)] text-[var(--ink-primary)]";
              if (revealExplanation) {
                if (isCorrectOpt) {
                  styleClass = "bg-[var(--accent-physics-soft)] border-[var(--accent-physics)] text-[var(--accent-physics-ink)]";
                } else if (selected && !isCorrectOpt) {
                  styleClass = "bg-[var(--status-danger-bg)] border-[var(--status-danger-ink)] text-[var(--status-danger-ink)]";
                }
              } else if (selected) {
                styleClass = "bg-[var(--accent-maths-soft)] border-[var(--accent-maths)] text-[var(--accent-maths-ink)]";
              }

              return (
                <button
                  key={optIdx}
                  type="button"
                  onClick={() =>
                    updateQuizAnswer(quiz.id, question.id, {
                      selectedOptionIndex: optIdx,
                      isCorrect: optIdx === question.correctOptionIndex,
                      revealed: isTutor ? true : answer.revealed,
                    })
                  }
                  className={`w-full text-left px-4 py-3 rounded-xl border transition-colors flex items-start gap-3 ${styleClass}`}
                >
                  <span className="w-6 h-6 rounded-md bg-black/5 flex items-center justify-center font-mono text-[12px] font-semibold shrink-0 mt-0.5">
                    {OPTION_LETTERS[optIdx] ?? optIdx + 1}
                  </span>
                  <div className="flex-1 min-w-0">
                    <MathMarkdown content={opt} />
                  </div>
                  {revealExplanation && isCorrectOpt && (
                    <CheckCircle2 className="w-4 h-4 text-[var(--accent-physics)] shrink-0 mt-1" />
                  )}
                  {revealExplanation && selected && !isCorrectOpt && (
                    <XCircle className="w-4 h-4 text-[var(--status-danger-ink)] shrink-0 mt-1" />
                  )}
                </button>
              );
            })}
          </div>
        )}

        {/* Structured / Essay Response + Marking Scheme Self-Check */}
        {question.questionType === "structured" && (
          <div className="space-y-3">
            <textarea
              rows={4}
              value={answer.structuredResponse ?? ""}
              onChange={(e) =>
                updateQuizAnswer(quiz.id, question.id, {
                  structuredResponse: e.target.value,
                })
              }
              placeholder="Write your approach, key equations, or final answer here (or work it out on paper, then reveal the marking scheme below)..."
              className="w-full px-3.5 py-2.5 rounded-xl border border-[var(--border-strong)] bg-[var(--bg-canvas)] text-[13.5px] text-[var(--ink-primary)]"
            />

            <div className="flex flex-wrap items-center gap-2.5">
              <button
                type="button"
                onClick={() =>
                  updateQuizAnswer(quiz.id, question.id, { revealed: true })
                }
                className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-[var(--btn-primary-bg)] text-[var(--btn-primary-ink)] text-[13px] font-medium hover:bg-[var(--btn-primary-hover)]"
              >
                <Eye className="w-4 h-4" />
                {answer.revealed ? "Marking Scheme Revealed" : "Reveal Answer & Marking Scheme"}
              </button>

              {revealExplanation && (
                <div className="flex items-center gap-2 text-[12.5px]">
                  <span className="text-[var(--ink-secondary)] font-medium">Self-grade:</span>
                  <input
                    type="number"
                    min={0}
                    max={question.marks}
                    value={answer.selfScore ?? 0}
                    onChange={(e) => {
                      const val = Math.min(
                        question.marks,
                        Math.max(0, Number(e.target.value) || 0)
                      );
                      updateQuizAnswer(quiz.id, question.id, { selfScore: val });
                    }}
                    className="w-16 px-2 py-1 rounded-lg border border-[var(--border-strong)] bg-[var(--bg-surface)] font-mono text-center"
                  />
                  <span className="text-[var(--ink-muted)]">/ {question.marks}</span>
                </div>
              )}
            </div>
          </div>
        )}

        {/* Hint toggle (Tutor Mode) */}
        {isTutor && question.hintMd && !revealExplanation && (
          <div>
            {!answer.hintUsed ? (
              <button
                type="button"
                onClick={() =>
                  updateQuizAnswer(quiz.id, question.id, { hintUsed: true })
                }
                className="inline-flex items-center gap-1.5 text-[12.5px] font-medium text-[var(--accent-chemistry-ink)] hover:underline"
              >
                <Lightbulb className="w-3.5 h-3.5" />
                Need a hint?
              </button>
            ) : (
              <div className="p-3.5 rounded-xl bg-[var(--accent-chemistry-soft)] border border-[var(--accent-chemistry-border)] text-[13px]">
                <div className="font-semibold text-[var(--accent-chemistry-ink)] text-[12px] mb-1">
                  Hint
                </div>
                <MathMarkdown content={question.hintMd} />
              </div>
            )}
          </div>
        )}

        {/* Step-by-step How-To-Solve Explanation */}
        {revealExplanation && (
          <div className="p-4 sm:p-5 rounded-xl bg-[var(--bg-canvas)] border border-[var(--border-subtle)] space-y-2.5">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="text-[12.5px] font-semibold uppercase tracking-wider text-[var(--accent-physics-ink)]">
                How to Solve · Step-by-Step Explanation
              </div>
              {question.conceptTag && (
                <span className="px-2 py-0.5 rounded bg-[var(--bg-surface)] border border-[var(--border-subtle)] text-[11px] text-[var(--ink-secondary)] font-medium">
                  {question.conceptTag}
                </span>
              )}
            </div>
            <div className="text-[13.5px] font-semibold text-[var(--ink-primary)]">
              <MathMarkdown content={`**Answer:** ${question.answerMd}`} />
            </div>
            <div className="pt-2 border-t border-[var(--border-subtle)]">
              <MathMarkdown content={question.explanationMd} />
            </div>
          </div>
        )}

        {/* Navigation Footer */}
        <div className="flex items-center justify-between pt-4 border-t border-[var(--border-soft)]">
          <button
            type="button"
            disabled={index === 0}
            onClick={() => setIndex((i) => Math.max(0, i - 1))}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] text-[13px] font-medium text-[var(--ink-primary)] disabled:opacity-40"
          >
            <ArrowLeft className="w-4 h-4" />
            Previous
          </button>

          {index < quiz.questions.length - 1 ? (
            <button
              type="button"
              onClick={() => setIndex((i) => Math.min(quiz.questions.length - 1, i + 1))}
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-[var(--btn-primary-bg)] text-[var(--btn-primary-ink)] text-[13px] font-medium"
            >
              Next
              <ArrowRight className="w-4 h-4" />
            </button>
          ) : (
            <button
              type="button"
              onClick={handleFinish}
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-[var(--accent-physics)] text-white text-[13px] font-semibold hover:opacity-90"
            >
              <CheckCircle2 className="w-4 h-4" />
              Finish &amp; See Breakdown
            </button>
          )}
        </div>
      </article>
    </div>
  );
}
