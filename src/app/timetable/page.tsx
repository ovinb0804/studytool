"use client";

import React, { useState } from "react";
import Link from "next/link";
import {
  Camera,
  FileText,
  Plus,
  RotateCcw,
  Trash2,
} from "lucide-react";
import { useStudy } from "@/components/StudyContext";
import {
  DAYS_OF_WEEK,
  SUBJECT_LIST,
  SUBJECTS,
  SUBMISSION_MODE_LABELS,
  formatTime12h,
} from "@/lib/subjects";
import type { SubjectId, SubmissionMode } from "@/lib/types";

export default function TimetablePage() {
  const {
    state,
    addTimetableSlot,
    deleteTimetableSlot,
    clearTimetable,
    resetDemoData,
  } = useStudy();

  const [subject, setSubject] = useState<SubjectId>("physics");
  const [className, setClassName] = useState("");
  const [teacherName, setTeacherName] = useState("");
  const [dayOfWeek, setDayOfWeek] = useState<number>(new Date().getDay());
  const [startTime, setStartTime] = useState("15:30");
  const [endTime, setEndTime] = useState("18:00");
  const [defaultMode, setDefaultMode] = useState<SubmissionMode>("pdf_and_sums");
  const [error, setError] = useState<string | null>(null);

  function handleSubjectChange(next: SubjectId) {
    setSubject(next);
    setDefaultMode(SUBJECTS[next].defaultMode);
  }

  function handleAdd(e: React.FormEvent) {
    e.preventDefault();
    if (!className.trim()) {
      setError("Please enter a class name (e.g., Physics Theory or Pure Maths).");
      return;
    }
    setError(null);
    addTimetableSlot({
      subject,
      className: className.trim(),
      teacherName: teacherName.trim(),
      dayOfWeek,
      startTime,
      endTime,
      defaultMode,
    });
    setClassName("");
    setTeacherName("");
  }

  return (
    <div className="space-y-8">
      <header className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <p className="text-[12.5px] font-medium text-[var(--ink-muted)] uppercase tracking-wide">
            Weekly Schedule
          </p>
          <h1 className="font-serif text-[32px] leading-[1.15] tracking-tight text-[var(--ink-primary)] mt-1">
            Tuition Timetable
          </h1>
          <p className="text-[14px] text-[var(--ink-secondary)] mt-1.5 max-w-2xl">
            Add each tuition class once. Choose whether it uses <strong>handwritten notes</strong> (Maths, Chemistry) or <strong>PDF tutes + worked sums</strong> (Physics) so the upload screen pre-configures automatically.
          </p>
        </div>

        <div className="flex items-center gap-2">
          {state.timetable.length > 0 && (
            <button
              type="button"
              onClick={clearTimetable}
              className="px-3 py-2 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] text-[12.5px] font-medium text-[var(--ink-secondary)] hover:bg-[var(--bg-hover)]"
            >
              Clear All
            </button>
          )}
          <button
            type="button"
            onClick={resetDemoData}
            className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] text-[12.5px] font-medium text-[var(--ink-secondary)] hover:bg-[var(--bg-hover)]"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            Load Sample
          </button>
        </div>
      </header>

      {/* Add Class Form */}
      <form onSubmit={handleAdd} className="paper-card p-5 sm:p-6 space-y-4">
        <h2 className="text-[15px] font-semibold text-[var(--ink-primary)]">
          Add a Tuition Class
        </h2>

        <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-3.5">
          <div>
            <label
              htmlFor="tt-subject"
              className="block text-[12px] font-medium text-[var(--ink-secondary)] mb-1.5"
            >
              Subject
            </label>
            <select
              id="tt-subject"
              value={subject}
              onChange={(e) => handleSubjectChange(e.target.value as SubjectId)}
              className="w-full px-3 py-2 rounded-lg border border-[var(--border-strong)] bg-[var(--bg-surface)] text-[13.5px] text-[var(--ink-primary)]"
            >
              {SUBJECT_LIST.map((id) => (
                <option key={id} value={id}>
                  {SUBJECTS[id].name}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label
              htmlFor="tt-name"
              className="block text-[12px] font-medium text-[var(--ink-secondary)] mb-1.5"
            >
              Class Name
            </label>
            <input
              id="tt-name"
              type="text"
              value={className}
              onChange={(e) => setClassName(e.target.value)}
              placeholder="e.g., Physics Theory & Sums"
              className="w-full px-3 py-2 rounded-lg border border-[var(--border-strong)] bg-[var(--bg-surface)] text-[13.5px] text-[var(--ink-primary)] placeholder:text-[var(--ink-faint)]"
            />
          </div>

          <div>
            <label
              htmlFor="tt-teacher"
              className="block text-[12px] font-medium text-[var(--ink-secondary)] mb-1.5"
            >
              Teacher / Institute (optional)
            </label>
            <input
              id="tt-teacher"
              type="text"
              value={teacherName}
              onChange={(e) => setTeacherName(e.target.value)}
              placeholder="e.g., Mr. Perera"
              className="w-full px-3 py-2 rounded-lg border border-[var(--border-strong)] bg-[var(--bg-surface)] text-[13.5px] text-[var(--ink-primary)] placeholder:text-[var(--ink-faint)]"
            />
          </div>

          <div>
            <label
              htmlFor="tt-day"
              className="block text-[12px] font-medium text-[var(--ink-secondary)] mb-1.5"
            >
              Day of Week
            </label>
            <select
              id="tt-day"
              value={dayOfWeek}
              onChange={(e) => setDayOfWeek(Number(e.target.value))}
              className="w-full px-3 py-2 rounded-lg border border-[var(--border-strong)] bg-[var(--bg-surface)] text-[13.5px] text-[var(--ink-primary)]"
            >
              {DAYS_OF_WEEK.map((d) => (
                <option key={d.value} value={d.value}>
                  {d.label}
                </option>
              ))}
            </select>
          </div>
        </div>

        <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-3.5 items-end">
          <div>
            <label
              htmlFor="tt-start"
              className="block text-[12px] font-medium text-[var(--ink-secondary)] mb-1.5"
            >
              Start Time
            </label>
            <input
              id="tt-start"
              type="time"
              value={startTime}
              onChange={(e) => setStartTime(e.target.value)}
              className="w-full px-3 py-2 rounded-lg border border-[var(--border-strong)] bg-[var(--bg-surface)] text-[13.5px] font-mono text-[var(--ink-primary)]"
            />
          </div>

          <div>
            <label
              htmlFor="tt-end"
              className="block text-[12px] font-medium text-[var(--ink-secondary)] mb-1.5"
            >
              End Time
            </label>
            <input
              id="tt-end"
              type="time"
              value={endTime}
              onChange={(e) => setEndTime(e.target.value)}
              className="w-full px-3 py-2 rounded-lg border border-[var(--border-strong)] bg-[var(--bg-surface)] text-[13.5px] font-mono text-[var(--ink-primary)]"
            />
          </div>

          <div>
            <label
              htmlFor="tt-mode"
              className="block text-[12px] font-medium text-[var(--ink-secondary)] mb-1.5"
            >
              Default Work Format
            </label>
            <select
              id="tt-mode"
              value={defaultMode}
              onChange={(e) => setDefaultMode(e.target.value as SubmissionMode)}
              className="w-full px-3 py-2 rounded-lg border border-[var(--border-strong)] bg-[var(--bg-surface)] text-[13.5px] text-[var(--ink-primary)]"
            >
              {(Object.keys(SUBMISSION_MODE_LABELS) as SubmissionMode[]).map((m) => (
                <option key={m} value={m}>
                  {SUBMISSION_MODE_LABELS[m].label}
                </option>
              ))}
            </select>
          </div>

          <button
            type="submit"
            className="inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-[var(--btn-primary-bg)] text-[var(--btn-primary-ink)] text-[13.5px] font-medium hover:bg-[var(--btn-primary-hover)] transition-colors"
          >
            <Plus className="w-4 h-4" />
            Add Class
          </button>
        </div>

        {error && <p className="text-[12.5px] text-[var(--status-danger-ink)]">{error}</p>}
      </form>

      {/* Weekly Schedule Columns */}
      <section className="space-y-3">
        <div className="flex items-center justify-between">
          <h2 className="text-[13px] font-semibold uppercase tracking-wider text-[var(--ink-secondary)]">
            Your Week ({state.timetable.length} classes)
          </h2>
          <Link href="/" className="text-[12.5px] font-medium text-[var(--accent-maths)] hover:underline">
            View Today&apos;s Dashboard →
          </Link>
        </div>

        <div className="grid sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-3.5">
          {DAYS_OF_WEEK.map((day) => {
            const slots = state.timetable
              .filter((s) => s.dayOfWeek === day.value)
              .sort((a, b) => a.startTime.localeCompare(b.startTime));
            const isToday = new Date().getDay() === day.value;

            return (
              <div
                key={day.value}
                className={`paper-card p-4 flex flex-col ${
                  isToday ? "border-[var(--accent-maths-border)] bg-[var(--accent-maths-soft)]" : ""
                }`}
              >
                <div className="flex items-center justify-between pb-2.5 mb-2.5 border-b border-[var(--border-soft)]">
                  <span className="text-[13.5px] font-semibold text-[var(--ink-primary)]">
                    {day.label}
                  </span>
                  {isToday && (
                    <span className="text-[10.5px] font-semibold px-1.5 py-0.5 rounded bg-[var(--accent-maths-soft)] text-[var(--accent-maths-ink)]">
                      Today
                    </span>
                  )}
                </div>

                {slots.length === 0 ? (
                  <p className="text-[12.5px] text-[var(--ink-faint)] py-3">No classes</p>
                ) : (
                  <div className="space-y-2.5">
                    {slots.map((slot) => {
                      const sub = SUBJECTS[slot.subject];
                      return (
                        <div
                          key={slot.id}
                          className="p-3 rounded-lg bg-[var(--bg-canvas)] border border-[var(--border-subtle)] space-y-1.5"
                        >
                          <div className="flex items-start justify-between gap-2">
                            <span
                              className="text-[10.5px] font-semibold px-1.5 py-0.5 rounded"
                              style={{
                                backgroundColor: sub.badgeBg,
                                color: sub.accentText,
                              }}
                            >
                              {sub.shortName}
                            </span>
                            <button
                              type="button"
                              onClick={() => deleteTimetableSlot(slot.id)}
                              aria-label={`Remove ${slot.className}`}
                              className="text-[var(--ink-faint)] hover:text-[var(--status-danger-ink)] transition-colors"
                            >
                              <Trash2 className="w-3.5 h-3.5" />
                            </button>
                          </div>
                          <div className="text-[13.5px] font-semibold text-[var(--ink-primary)] leading-snug">
                            {slot.className}
                          </div>
                          <div className="text-[11.5px] font-mono text-[var(--ink-secondary)]">
                            {formatTime12h(slot.startTime)} – {formatTime12h(slot.endTime)}
                          </div>
                          <div className="flex items-center gap-1 text-[11px] text-[var(--ink-muted)]">
                            {slot.defaultMode === "pdf_and_sums" ? (
                              <FileText className="w-3 h-3" />
                            ) : (
                              <Camera className="w-3 h-3" />
                            )}
                            {SUBMISSION_MODE_LABELS[slot.defaultMode].short}
                            {slot.teacherName ? ` · ${slot.teacherName}` : ""}
                          </div>
                        </div>
                      );
                    })}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </section>
    </div>
  );
}
