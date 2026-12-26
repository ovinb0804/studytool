"use client";

import React from "react";
import Link from "next/link";
import {
  ArrowRight,
  BookOpen,
  CalendarDays,
  Camera,
  CheckCircle2,
  ClipboardCheck,
  Clock,
  FileText,
  GraduationCap,
  RotateCcw,
  SkipForward,
  Unlock,
} from "lucide-react";
import { useStudy } from "@/components/StudyContext";
import { MathMarkdown } from "@/components/MathMarkdown";
import {
  SUBJECT_LIST,
  SUBJECTS,
  SUBMISSION_MODE_LABELS,
  formatTime12h,
} from "@/lib/subjects";
import { getUnitById, getUnitsBySubject } from "@/data/syllabus";

export default function TodayDashboardPage() {
  const {
    state,
    hydrated,
    todaySessions,
    backlogSessions,
    pendingCount,
    skipClassSession,
    restoreClassSession,
  } = useStudy();

  const todayStr = new Date().toLocaleDateString("en-LK", {
    weekday: "long",
    day: "numeric",
    month: "long",
  });

  const needsTimetableSetup = hydrated && state.timetable.length === 0;
  const completedUnitsTotal = Object.values(state.unitProgress).filter(
    (s) => s === "completed"
  ).length;
  const recentSubmissions = state.submissions.slice(0, 3);
  const recentQuizzes = state.quizzes.slice(0, 2);

  return (
    <div className="space-y-8">
      {/* Header */}
      <header className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <p className="text-[12.5px] font-medium text-[#7C828C] tracking-wide uppercase">
            {todayStr}
          </p>
          <h1 className="font-serif text-[32px] sm:text-[36px] leading-[1.15] tracking-tight text-[#1A1D21] mt-1">
            Study Desk
          </h1>
          <p className="text-[14.5px] text-[#565D67] mt-1.5">
            Track today&apos;s tuition classes, submit notes or Physics PDFs, unlock Past A/L sets per unit, and drill Term Tests.
          </p>
        </div>

        <div className="flex items-center gap-2.5 shrink-0">
          <Link
            href="/practice?tab=term"
            className="inline-flex items-center gap-2 px-3.5 py-2 rounded-xl border border-[#D5D0C5] bg-white text-[13px] font-medium text-[#1A1D21] hover:bg-[#F5F3EE] transition-colors whitespace-nowrap shrink-0"
          >
            <GraduationCap className="w-4 h-4 text-[#274C77]" />
            Term Test
          </Link>
          <Link
            href="/submit"
            className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-[#1A2433] text-white text-[13px] font-medium hover:bg-[#243247] transition-colors whitespace-nowrap shrink-0"
          >
            <Camera className="w-4 h-4" />
            Submit Work
          </Link>
        </div>
      </header>

      {/* First-Time Timetable Setup Prompt (Non-Blocking) */}
      {needsTimetableSetup && (
        <section className="paper-card p-6 border-[#C6D6E8] bg-[#F5F8FC]">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div className="space-y-1">
              <div className="text-[12px] font-semibold uppercase tracking-wider text-[#274C77]">
                First step · Setup
              </div>
              <h2 className="text-[18px] font-semibold text-[#1A1D21]">
                Enter your weekly tuition timetable
              </h2>
              <p className="text-[13.5px] text-[#565D67] max-w-xl">
                Add your Combined Mathematics, Physics, and Chemistry class times so StudyTool knows when to prompt you for daily notes or PDF tutes. You can still explore Syllabus and Term Tests anytime.
              </p>
            </div>
            <Link
              href="/timetable"
              className="inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-[#274C77] text-white text-[13.5px] font-medium hover:bg-[#1E3A5F] shrink-0"
            >
              <CalendarDays className="w-4 h-4" />
              Set Up Timetable
            </Link>
          </div>
        </section>
      )}

      {/* Priority Submission Banner (High Priority, NEVER Blocking) */}
      {!needsTimetableSetup && (
        <section aria-labelledby="priority-heading" className="space-y-3">
          <div className="flex items-center justify-between">
            <h2
              id="priority-heading"
              className="text-[13px] font-semibold uppercase tracking-wider text-[#565D67] flex items-center gap-2"
            >
              <span>Today&apos;s Classes &amp; Priority Submissions</span>
              {hydrated && pendingCount > 0 ? (
                <span className="px-2 py-0.5 rounded-full text-[11px] font-semibold normal-case tracking-normal bg-[#B45309]/12 text-[#8F4008]">
                  {pendingCount} pending · not blocking
                </span>
              ) : (
                <span className="px-2 py-0.5 rounded-full text-[11px] font-semibold normal-case tracking-normal bg-[#15803D]/12 text-[#166534]">
                  All caught up
                </span>
              )}
            </h2>
            <Link
              href="/timetable"
              className="text-[12.5px] font-medium text-[#565D67] hover:text-[#1A1D21]"
            >
              Edit timetable
            </Link>
          </div>

          {todaySessions.length === 0 && backlogSessions.length === 0 ? (
            <div className="paper-card p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div className="flex items-center gap-3">
                <div className="w-9 h-9 rounded-lg bg-[#F3F1EC] flex items-center justify-center text-[#565D67]">
                  <CalendarDays className="w-4 h-4" />
                </div>
                <div>
                  <div className="text-[14px] font-semibold text-[#1A1D21]">
                    No tuition classes scheduled today
                  </div>
                  <div className="text-[12.5px] text-[#565D67]">
                    Great day to revise a completed unit or take a quick Term Test drill.
                  </div>
                </div>
              </div>
              <Link
                href="/submit"
                className="text-[13px] font-medium text-[#274C77] hover:underline shrink-0"
              >
                Upload extra notes →
              </Link>
            </div>
          ) : (
            <div className="grid gap-3">
              {todaySessions.map((item) => {
                const sub = SUBJECTS[item.slot.subject];
                const mode = SUBMISSION_MODE_LABELS[item.slot.defaultMode];
                return (
                  <div
                    key={item.key}
                    className={`paper-card p-4 sm:p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4 ${
                      item.status === "pending"
                        ? "border-[#EED2B0] bg-[#FFFCF7]"
                        : ""
                    }`}
                  >
                    <div className="flex items-start gap-3.5 min-w-0">
                      <div
                        className="w-1.5 self-stretch rounded-full shrink-0"
                        style={{ backgroundColor: sub.accent }}
                        aria-hidden="true"
                      />
                      <div className="min-w-0">
                        <div className="flex flex-wrap items-center gap-2">
                          <span
                            className="px-2 py-0.5 rounded-md text-[11px] font-semibold"
                            style={{
                              backgroundColor: sub.badgeBg,
                              color: sub.accentText,
                            }}
                          >
                            {sub.shortName}
                          </span>
                          <span className="text-[12px] text-[#7C828C] font-mono">
                            {formatTime12h(item.slot.startTime)} –{" "}
                            {formatTime12h(item.slot.endTime)}
                          </span>
                          <span className="inline-flex items-center gap-1 text-[11.5px] text-[#565D67]">
                            {item.slot.defaultMode === "pdf_and_sums" ? (
                              <FileText className="w-3 h-3" />
                            ) : (
                              <Camera className="w-3 h-3" />
                            )}
                            {mode.short}
                          </span>
                        </div>
                        <div className="text-[15px] font-semibold text-[#1A1D21] mt-1 truncate">
                          {item.slot.className}
                        </div>
                        {item.slot.teacherName && (
                          <div className="text-[12.5px] text-[#565D67]">
                            {item.slot.teacherName}
                          </div>
                        )}
                      </div>
                    </div>

                    <div className="flex items-center gap-2 shrink-0 sm:ml-4">
                      {item.status === "pending" && (
                        <>
                          <button
                            type="button"
                            onClick={() =>
                              skipClassSession(item.slot.id, item.sessionDate)
                            }
                            className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg border border-[#E7E4DC] bg-white text-[12.5px] font-medium text-[#565D67] hover:bg-[#F5F3EE] transition-colors"
                          >
                            <SkipForward className="w-3.5 h-3.5" />
                            No Class
                          </button>
                          <Link
                            href={`/submit?slotId=${encodeURIComponent(
                              item.slot.id
                            )}&date=${item.sessionDate}`}
                            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-[#1A2433] text-white text-[12.5px] font-medium hover:bg-[#243247] transition-colors"
                          >
                            {item.slot.defaultMode === "pdf_and_sums" ? (
                              <FileText className="w-3.5 h-3.5" />
                            ) : (
                              <Camera className="w-3.5 h-3.5" />
                            )}
                            Submit Today&apos;s Work
                          </Link>
                        </>
                      )}

                      {item.status === "submitted" && (
                        <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#EDF7F5] text-[#0D5C56] text-[12.5px] font-semibold">
                          <CheckCircle2 className="w-4 h-4" />
                          Submitted
                        </span>
                      )}

                      {item.status === "skipped" && (
                        <div className="flex items-center gap-2">
                          <span className="text-[12.5px] text-[#7C828C] font-medium">
                            Skipped (No class)
                          </span>
                          <button
                            type="button"
                            onClick={() =>
                              restoreClassSession(item.slot.id, item.sessionDate)
                            }
                            className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg border border-[#E7E4DC] text-[12px] font-medium text-[#565D67] hover:bg-[#F5F3EE]"
                          >
                            <RotateCcw className="w-3 h-3" />
                            Undo
                          </button>
                        </div>
                      )}
                    </div>
                  </div>
                );
              })}

              {/* Recent Missed Backlog (Compact) */}
              {backlogSessions.length > 0 && (
                <div className="pt-2">
                  <div className="text-[12px] font-medium text-[#7C828C] mb-2 flex items-center gap-1.5">
                    <Clock className="w-3.5 h-3.5" />
                    Earlier pending classes (optional catch-up)
                  </div>
                  <div className="grid sm:grid-cols-2 gap-2.5">
                    {backlogSessions.slice(0, 4).map((item) => {
                      const sub = SUBJECTS[item.slot.subject];
                      return (
                        <div
                          key={item.key}
                          className="paper-card px-4 py-3 flex items-center justify-between gap-3"
                        >
                          <div className="min-w-0">
                            <div className="flex items-center gap-1.5">
                              <span
                                className="w-2 h-2 rounded-full shrink-0"
                                style={{ backgroundColor: sub.accent }}
                              />
                              <span className="text-[13px] font-medium text-[#1A1D21] truncate">
                                {item.slot.className}
                              </span>
                            </div>
                            <div className="text-[11.5px] text-[#7C828C] font-mono mt-0.5">
                              {item.sessionDate}
                            </div>
                          </div>
                          <div className="flex items-center gap-1.5 shrink-0">
                            <button
                              type="button"
                              onClick={() =>
                                skipClassSession(item.slot.id, item.sessionDate)
                              }
                              className="px-2 py-1 rounded-md text-[11.5px] text-[#7C828C] hover:bg-[#F3F1EC]"
                            >
                              Skip
                            </button>
                            <Link
                              href={`/submit?slotId=${encodeURIComponent(
                                item.slot.id
                              )}&date=${item.sessionDate}`}
                              className="px-2.5 py-1 rounded-md bg-[#F3F1EC] hover:bg-[#E7E4DC] text-[12px] font-medium text-[#1A1D21]"
                            >
                              Upload
                            </Link>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>
              )}
            </div>
          )}
        </section>
      )}

      {/* Subject Progress & Unlocked Units */}
      <section aria-labelledby="subjects-heading" className="space-y-3">
        <div className="flex items-center justify-between">
          <h2
            id="subjects-heading"
            className="text-[13px] font-semibold uppercase tracking-wider text-[#565D67]"
          >
            Syllabus Progress · {completedUnitsTotal} units unlocked
          </h2>
          <Link
            href="/syllabus"
            className="text-[12.5px] font-medium text-[#565D67] hover:text-[#1A1D21]"
          >
            Open syllabus →
          </Link>
        </div>

        <div className="grid md:grid-cols-3 gap-4">
          {SUBJECT_LIST.map((subjectId) => {
            const sub = SUBJECTS[subjectId];
            const units = getUnitsBySubject(subjectId);
            const completed = units.filter(
              (u) => state.unitProgress[u.id] === "completed"
            ).length;
            const inProgress = units.filter(
              (u) => state.unitProgress[u.id] === "in_progress"
            ).length;
            const pct = units.length > 0 ? Math.round((completed / units.length) * 100) : 0;
            const unlockedQuestions = state.questions.filter(
              (q) =>
                q.subject === subjectId &&
                state.unitProgress[q.unitId] === "completed"
            ).length;

            return (
              <Link
                key={subjectId}
                href={`/syllabus?subject=${subjectId}`}
                className="paper-card paper-card-hover p-5 flex flex-col justify-between"
              >
                <div>
                  <div className="flex items-center justify-between gap-2">
                    <span
                      className="text-[11px] font-semibold px-2 py-0.5 rounded-md"
                      style={{ backgroundColor: sub.badgeBg, color: sub.accentText }}
                    >
                      Code {sub.code}
                    </span>
                    <span className="text-[11.5px] text-[#7C828C]">
                      {sub.defaultMode === "pdf_and_sums" ? "PDF + Sums" : "Handwritten Notes"}
                    </span>
                  </div>
                  <h3 className="font-serif text-[20px] font-medium text-[#1A1D21] mt-3 leading-snug">
                    {sub.name}
                  </h3>
                  <p className="text-[12.5px] text-[#565D67] mt-1">
                    {completed} of {units.length} units completed
                    {inProgress > 0 ? ` · ${inProgress} in progress` : ""}
                  </p>
                </div>

                <div className="mt-5">
                  <div className="h-1.5 w-full rounded-full bg-[#EFECE5] overflow-hidden">
                    <div
                      className="h-full rounded-full transition-all duration-300"
                      style={{
                        width: `${Math.max(pct, completed > 0 ? 6 : 0)}%`,
                        backgroundColor: sub.accent,
                      }}
                    />
                  </div>
                  <div className="flex items-center justify-between mt-2.5 text-[12px]">
                    <span className="inline-flex items-center gap-1 text-[#565D67] font-medium">
                      <Unlock className="w-3.5 h-3.5" style={{ color: sub.accent }} />
                      {unlockedQuestions} unlocked Qs
                    </span>
                    <span className="font-mono text-[#7C828C]">{pct}%</span>
                  </div>
                </div>
              </Link>
            );
          })}
        </div>
      </section>

      {/* Bottom Split: Recent Notes & Quick Practice */}
      <div className="grid lg:grid-cols-5 gap-6">
        <section className="lg:col-span-3 space-y-3">
          <div className="flex items-center justify-between">
            <h2 className="text-[13px] font-semibold uppercase tracking-wider text-[#565D67]">
              Recent Class Submissions
            </h2>
            <Link
              href="/submit"
              className="text-[12.5px] font-medium text-[#565D67] hover:text-[#1A1D21]"
            >
              New submission →
            </Link>
          </div>

          {recentSubmissions.length === 0 ? (
            <div className="paper-card p-6 text-center text-[13.5px] text-[#565D67]">
              No notes submitted yet. Photograph your class notes or upload a Physics PDF tute to generate summaries and daily quizzes.
            </div>
          ) : (
            <div className="space-y-2.5">
              {recentSubmissions.map((entry) => {
                const sub = SUBJECTS[entry.subject];
                const unit = getUnitById(entry.unitId);
                return (
                  <div key={entry.id} className="paper-card p-4">
                    <div className="flex items-start justify-between gap-3">
                      <div className="min-w-0">
                        <div className="flex flex-wrap items-center gap-2">
                          <span
                            className="text-[11px] font-semibold px-2 py-0.5 rounded-md"
                            style={{
                              backgroundColor: sub.badgeBg,
                              color: sub.accentText,
                            }}
                          >
                            {sub.shortName}
                          </span>
                          {unit && (
                            <span className="text-[11.5px] text-[#7C828C]">
                              Unit {unit.unitNumber}: {unit.title}
                            </span>
                          )}
                        </div>
                        <h3 className="text-[14.5px] font-semibold text-[#1A1D21] mt-1.5">
                          {entry.title}
                        </h3>
                        <div className="flex flex-wrap gap-1.5 mt-2">
                          {entry.detectedTopics.slice(0, 3).map((t) => (
                            <span
                              key={t}
                              className="px-2 py-0.5 rounded-md bg-[#F3F1EC] text-[11.5px] text-[#565D67]"
                            >
                              {t}
                            </span>
                          ))}
                        </div>
                      </div>
                      {entry.quizId && (
                        <Link
                          href={`/practice/quiz/${entry.quizId}`}
                          className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-[#F3F1EC] hover:bg-[#E7E4DC] text-[12px] font-medium text-[#1A1D21] shrink-0"
                        >
                          Quiz
                          <ArrowRight className="w-3 h-3" />
                        </Link>
                      )}
                    </div>
                    {entry.coverageGaps.length > 0 && (
                      <div className="mt-2.5 pt-2.5 border-t border-[#F0EDE6] flex items-start gap-1.5 text-[12px] text-[#8F4008]">
                        <span className="font-semibold shrink-0 mt-[1px]">Resource book check:</span>
                        <MathMarkdown
                          content={entry.coverageGaps[0]}
                          className="text-[12px] text-[#8F4008] [&>p]:m-0 [&_strong]:text-[#7C3506]"
                        />
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          )}
        </section>

        <section className="lg:col-span-2 space-y-3">
          <h2 className="text-[13px] font-semibold uppercase tracking-wider text-[#565D67]">
            Exam Practice
          </h2>

          <div className="space-y-2.5">
            <Link
              href="/practice?tab=term"
              className="paper-card paper-card-hover p-4 block"
            >
              <div className="flex items-start gap-3">
                <div className="w-9 h-9 rounded-lg bg-[#EEF3F8] text-[#274C77] flex items-center justify-center shrink-0">
                  <ClipboardCheck className="w-4 h-4" />
                </div>
                <div>
                  <h3 className="text-[14.5px] font-semibold text-[#1A1D21]">
                    Term Test Practice
                  </h3>
                  <p className="text-[12.5px] text-[#565D67] mt-0.5 leading-relaxed">
                    Build a paper strictly from syllabus units covered up to G12/G13 Term 1, 2, or 3 with step-by-step explanations.
                  </p>
                </div>
              </div>
            </Link>

            <Link
              href="/practice?tab=unlock"
              className="paper-card paper-card-hover p-4 block"
            >
              <div className="flex items-start gap-3">
                <div className="w-9 h-9 rounded-lg bg-[#EDF7F5] text-[#0F766E] flex items-center justify-center shrink-0">
                  <Unlock className="w-4 h-4" />
                </div>
                <div>
                  <h3 className="text-[14.5px] font-semibold text-[#1A1D21]">
                    Unit-Unlocked Past A/L Sets
                  </h3>
                  <p className="text-[12.5px] text-[#565D67] mt-0.5 leading-relaxed">
                    Practice Past A/L &amp; style-matched AI questions for the {completedUnitsTotal} unit{completedUnitsTotal === 1 ? "" : "s"} you&apos;ve marked complete.
                  </p>
                </div>
              </div>
            </Link>

            <Link
              href="/library"
              className="paper-card paper-card-hover p-4 block"
            >
              <div className="flex items-start gap-3">
                <div className="w-9 h-9 rounded-lg bg-[#FCF4EB] text-[#B45309] flex items-center justify-center shrink-0">
                  <BookOpen className="w-4 h-4" />
                </div>
                <div>
                  <h3 className="text-[14.5px] font-semibold text-[#1A1D21]">
                    Resource Books &amp; Past Papers
                  </h3>
                  <p className="text-[12.5px] text-[#565D67] mt-0.5 leading-relaxed">
                    {state.pastPapers.length} starter paper record{state.pastPapers.length === 1 ? "" : "s"} · Drop full NIE PDFs to enrich AI context.
                  </p>
                </div>
              </div>
            </Link>

            {recentQuizzes.length > 0 && (
              <div className="paper-card p-4 space-y-2">
                <div className="text-[11.5px] font-semibold uppercase tracking-wider text-[#7C828C]">
                  Recent Attempts
                </div>
                {recentQuizzes.map((q) => (
                  <Link
                    key={q.id}
                    href={`/practice/quiz/${q.id}`}
                    className="flex items-center justify-between text-[13px] py-1 hover:text-[#274C77]"
                  >
                    <span className="truncate pr-2 font-medium">{q.title}</span>
                    <span className="font-mono text-[12px] text-[#565D67] shrink-0">
                      {q.score}/{q.totalMarks}
                    </span>
                  </Link>
                ))}
              </div>
            )}
          </div>
        </section>
      </div>
    </div>
  );
}
