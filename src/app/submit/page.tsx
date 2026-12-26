"use client";

import React, { Suspense, useMemo, useRef, useState } from "react";
import { useSearchParams } from "next/navigation";
import Link from "next/link";
import {
  AlertTriangle,
  ArrowRight,
  Camera,
  CheckCircle2,
  FileText,
  Loader2,
  Sparkles,
  Trash2,
  Upload,
} from "lucide-react";
import { useStudy } from "@/components/StudyContext";
import { MathMarkdown } from "@/components/MathMarkdown";
import {
  SUBJECT_LIST,
  SUBJECTS,
  SUBMISSION_MODE_LABELS,
} from "@/lib/subjects";
import { getUnitsBySubject } from "@/data/syllabus";
import {
  compressImageFile,
  formatBytes,
  readFileAsBase64,
} from "@/lib/compress-image";
import type {
  MediaAttachment,
  Question,
  SubjectId,
  SubmissionMode,
} from "@/lib/types";

interface StagedFile extends MediaAttachment {
  base64: string;
}

interface AnalyzeResult {
  summaryMd: string;
  workedSumsMd: string;
  detectedTopics: string[];
  coverageGaps: string[];
  legibilityWarnings: string[];
  suggestedUnitId?: string;
  aiModel: string;
  usedFallback?: boolean;
  fallbackNotice?: string;
  questions: Omit<Question, "id">[];
}

function SubmitPageInner() {
  const searchParams = useSearchParams();
  const slotIdParam = searchParams.get("slotId") ?? "";
  const dateParam = searchParams.get("date") ?? "";

  const { state, addSubmission } = useStudy();

  const linkedSlot = useMemo(
    () => state.timetable.find((s) => s.id === slotIdParam),
    [state.timetable, slotIdParam]
  );

  const [subject, setSubject] = useState<SubjectId>(
    linkedSlot?.subject ?? "physics"
  );
  const [unitId, setUnitId] = useState<string>(
    getUnitsBySubject(linkedSlot?.subject ?? "physics")[0]?.id ?? ""
  );
  const [mode, setMode] = useState<SubmissionMode>(
    linkedSlot?.defaultMode ?? SUBJECTS[linkedSlot?.subject ?? "physics"].defaultMode
  );
  const [title, setTitle] = useState<string>(linkedSlot?.className ?? "");
  const [studentNotes, setStudentNotes] = useState("");
  const [files, setFiles] = useState<StagedFile[]>([]);
  const [compressing, setCompressing] = useState(false);
  const [analyzing, setAnalyzing] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [result, setResult] = useState<{
    data: AnalyzeResult;
    quizId?: string;
  } | null>(null);

  const imageInputRef = useRef<HTMLInputElement>(null);
  const cameraInputRef = useRef<HTMLInputElement>(null);
  const pdfInputRef = useRef<HTMLInputElement>(null);

  const subjectUnits = useMemo(() => getUnitsBySubject(subject), [subject]);

  function handleSubjectSwitch(next: SubjectId) {
    setSubject(next);
    setMode(SUBJECTS[next].defaultMode);
    const units = getUnitsBySubject(next);
    setUnitId(units[0]?.id ?? "");
    setResult(null);
  }

  async function handleFilesAdded(
    fileList: FileList | null,
    expectedKind: "image" | "pdf"
  ) {
    if (!fileList || fileList.length === 0) return;
    setError(null);
    setCompressing(true);

    try {
      const additions: StagedFile[] = [];
      for (const file of Array.from(fileList)) {
        const isPdf = file.type === "application/pdf" || file.name.toLowerCase().endsWith(".pdf");
        if (expectedKind === "pdf" || isPdf) {
          if (file.size > 15 * 1024 * 1024) {
            setError(`${file.name} exceeds 15 MB. Please split or compress large PDFs.`);
            continue;
          }
          const read = await readFileAsBase64(file);
          additions.push({
            id: `file-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
            name: file.name,
            mimeType: "application/pdf",
            sizeBytes: read.sizeBytes,
            base64: read.base64,
            kind: "pdf",
          });
        } else {
          const compressed = await compressImageFile(file);
          additions.push({
            id: `img-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
            name: file.name,
            mimeType: compressed.mimeType,
            sizeBytes: compressed.sizeBytes,
            base64: compressed.base64,
            dataUrl: compressed.dataUrl,
            kind: "image",
          });
        }
      }
      setFiles((prev) => [...prev, ...additions]);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not process selected file(s).");
    } finally {
      setCompressing(false);
    }
  }

  function removeFile(id: string) {
    setFiles((prev) => prev.filter((f) => f.id !== id));
  }

  async function handleAnalyze(e: React.FormEvent) {
    e.preventDefault();
    if (files.length === 0 && !studentNotes.trim()) {
      setError("Upload at least one photo or PDF, or paste short class notes to analyze.");
      return;
    }

    setError(null);
    setAnalyzing(true);
    setResult(null);

    try {
      const selectedUnit = subjectUnits.find((u) => u.id === unitId);
      const customResource = unitId ? state.customResourceText[unitId] ?? "" : "";

      const res = await fetch("/api/analyze", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          subject,
          unitId,
          unitTitle: selectedUnit?.title ?? "",
          submissionMode: mode,
          title: title.trim() || `${SUBJECTS[subject].shortName} Class Work`,
          studentNotes: studentNotes.trim(),
          resourceBookContext: [
            selectedUnit?.resourceBookSummary ?? "",
            selectedUnit?.learningOutcomes?.join(" ") ?? "",
            customResource.slice(0, 6000),
          ]
            .filter(Boolean)
            .join("\n"),
          files: files.map((f) => ({
            name: f.name,
            mimeType: f.mimeType,
            base64: f.base64,
            kind: f.kind,
          })),
        }),
      });

      const json = (await res.json()) as AnalyzeResult & { error?: string };
      if (!res.ok) {
        throw new Error(json.error || "Analysis failed.");
      }

      const finalUnitId = json.suggestedUnitId || unitId;
      const saved = addSubmission(
        {
          sessionId: linkedSlot
            ? `sess-${linkedSlot.id}-${dateParam || new Date().toISOString().slice(0, 10)}`
            : undefined,
          slotId: linkedSlot?.id,
          subject,
          unitId: finalUnitId,
          submissionMode: mode,
          title: title.trim() || `${SUBJECTS[subject].shortName} Class Work`,
          mediaFiles: files.map(({ id, name, mimeType, sizeBytes, dataUrl, kind }) => ({
            id,
            name,
            mimeType,
            sizeBytes,
            dataUrl,
            kind,
          })),
          aiSummaryMd: json.summaryMd,
          workedSumsMd: json.workedSumsMd ?? "",
          detectedTopics: json.detectedTopics ?? [],
          coverageGaps: json.coverageGaps ?? [],
          legibilityWarnings: json.legibilityWarnings ?? [],
          studentNotes: studentNotes.trim(),
          aiModel: json.aiModel,
        },
        json.questions ?? []
      );

      setResult({ data: json, quizId: saved.quizId });
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to analyze submission.");
    } finally {
      setAnalyzing(false);
    }
  }

  return (
    <div className="space-y-8">
      <header>
        <p className="text-[12.5px] font-medium text-[var(--ink-muted)] uppercase tracking-wide">
          {linkedSlot ? `Linked class · ${linkedSlot.className}` : "Daily Submission"}
        </p>
        <h1 className="font-serif text-[32px] leading-[1.15] tracking-tight text-[var(--ink-primary)] mt-1">
          Submit Class Work
        </h1>
        <p className="text-[14px] text-[var(--ink-secondary)] mt-1.5 max-w-2xl">
          Photograph multi-page handwritten notes (Combined Maths, Chemistry) or upload a PDF tute along with worked sums (Physics). The AI cross-checks against the unit&apos;s NIE Resource Book context, writes a LaTeX summary, and creates a daily quiz.
        </p>
      </header>

      <div className="grid lg:grid-cols-5 gap-6 items-start">
        <form onSubmit={handleAnalyze} className="lg:col-span-3 paper-card p-5 sm:p-6 space-y-5">
          {/* Subject Pills */}
          <div>
            <span className="block text-[12px] font-medium text-[var(--ink-secondary)] mb-2">
              Subject
            </span>
            <div className="flex flex-wrap gap-2">
              {SUBJECT_LIST.map((id) => {
                const sub = SUBJECTS[id];
                const active = subject === id;
                return (
                  <button
                    key={id}
                    type="button"
                    onClick={() => handleSubjectSwitch(id)}
                    className={`px-3.5 py-2 rounded-xl text-[13px] font-semibold border transition-colors ${
                      active
                        ? "border-transparent text-white"
                        : "bg-[var(--bg-surface)] border-[var(--border-subtle)] text-[var(--ink-secondary)] hover:bg-[var(--bg-hover)]"
                    }`}
                    style={active ? { backgroundColor: sub.accent } : undefined}
                  >
                    {sub.name}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Class Mode */}
          <div>
            <span className="block text-[12px] font-medium text-[var(--ink-secondary)] mb-2">
              Submission Type
            </span>
            <div className="grid sm:grid-cols-3 gap-2">
              {(Object.keys(SUBMISSION_MODE_LABELS) as SubmissionMode[]).map((m) => {
                const info = SUBMISSION_MODE_LABELS[m];
                const active = mode === m;
                return (
                  <button
                    key={m}
                    type="button"
                    onClick={() => setMode(m)}
                    className={`text-left p-3 rounded-xl border transition-colors ${
                      active
                        ? "border-[var(--ink-primary)] bg-[var(--bg-hover)]"
                        : "border-[var(--border-subtle)] bg-[var(--bg-surface)] hover:bg-[var(--bg-canvas)]"
                    }`}
                  >
                    <div className="text-[12.5px] font-semibold text-[var(--ink-primary)]">
                      {info.short}
                    </div>
                    <div className="text-[11px] text-[var(--ink-muted)] mt-0.5 leading-snug">
                      {info.description}
                    </div>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Unit & Title */}
          <div className="grid sm:grid-cols-2 gap-3.5">
            <div>
              <label
                htmlFor="sub-unit"
                className="block text-[12px] font-medium text-[var(--ink-secondary)] mb-1.5"
              >
                Syllabus Unit (for Resource Book context)
              </label>
              <select
                id="sub-unit"
                value={unitId}
                onChange={(e) => setUnitId(e.target.value)}
                className="w-full px-3 py-2 rounded-lg border border-[var(--border-strong)] bg-[var(--bg-surface)] text-[13px] text-[var(--ink-primary)]"
              >
                {subjectUnits.map((u) => (
                  <option key={u.id} value={u.id}>
                    U{u.unitNumber}: {u.title} (G{u.grade} {u.termLabel})
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label
                htmlFor="sub-title"
                className="block text-[12px] font-medium text-[var(--ink-secondary)] mb-1.5"
              >
                Lesson Title
              </label>
              <input
                id="sub-title"
                type="text"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="e.g., Projectile Motion Worked Sums"
                className="w-full px-3 py-2 rounded-lg border border-[var(--border-strong)] bg-[var(--bg-surface)] text-[13px] text-[var(--ink-primary)]"
              />
            </div>
          </div>

          {/* Mixed Media Upload Zone */}
          <div className="space-y-3">
            <span className="block text-[12px] font-medium text-[var(--ink-secondary)]">
              Upload Photos &amp; PDF Tutes
            </span>

            <div className="grid sm:grid-cols-3 gap-2.5">
              <button
                type="button"
                onClick={() => cameraInputRef.current?.click()}
                className="flex flex-col items-center justify-center gap-1.5 p-4 rounded-xl border border-dashed border-[var(--border-strong)] bg-[var(--bg-canvas)] hover:bg-[var(--bg-muted)] transition-colors"
              >
                <Camera className="w-5 h-5 text-[var(--ink-primary)]" />
                <span className="text-[12.5px] font-semibold">Take Photo</span>
                <span className="text-[11px] text-[var(--ink-muted)]">Notebook / sums</span>
              </button>

              <button
                type="button"
                onClick={() => imageInputRef.current?.click()}
                className="flex flex-col items-center justify-center gap-1.5 p-4 rounded-xl border border-dashed border-[var(--border-strong)] bg-[var(--bg-canvas)] hover:bg-[var(--bg-muted)] transition-colors"
              >
                <Upload className="w-5 h-5 text-[var(--ink-primary)]" />
                <span className="text-[12.5px] font-semibold">Add Note Pages</span>
                <span className="text-[11px] text-[var(--ink-muted)]">Multi-image JPG/PNG</span>
              </button>

              <button
                type="button"
                onClick={() => pdfInputRef.current?.click()}
                className="flex flex-col items-center justify-center gap-1.5 p-4 rounded-xl border border-dashed border-[var(--accent-physics-border)] bg-[var(--accent-physics-soft)] hover:bg-[var(--accent-physics-soft)] transition-colors"
              >
                <FileText className="w-5 h-5 text-[var(--accent-physics)]" />
                <span className="text-[12.5px] font-semibold text-[var(--accent-physics-ink)]">
                  Upload Tute PDF
                </span>
                <span className="text-[11px] text-[var(--accent-physics)]/80">Physics / handout PDF</span>
              </button>
            </div>

            <input
              ref={cameraInputRef}
              type="file"
              accept="image/*"
              capture="environment"
              className="hidden"
              onChange={(e) => handleFilesAdded(e.target.files, "image")}
            />
            <input
              ref={imageInputRef}
              type="file"
              accept="image/*"
              multiple
              className="hidden"
              onChange={(e) => handleFilesAdded(e.target.files, "image")}
            />
            <input
              ref={pdfInputRef}
              type="file"
              accept="application/pdf"
              multiple
              className="hidden"
              onChange={(e) => handleFilesAdded(e.target.files, "pdf")}
            />

            {compressing && (
              <p className="text-[12px] text-[var(--ink-secondary)] flex items-center gap-1.5">
                <Loader2 className="w-3.5 h-3.5 animate-spin" />
                Optimizing photos for fast AI vision analysis...
              </p>
            )}

            {files.length > 0 && (
              <div className="grid sm:grid-cols-2 gap-2.5 pt-1">
                {files.map((f) => (
                  <div
                    key={f.id}
                    className="flex items-center gap-2.5 p-2 rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-surface)]"
                  >
                    {f.kind === "image" && f.dataUrl ? (
                      // eslint-disable-next-line @next/next/no-img-element
                      <img
                        src={f.dataUrl}
                        alt={f.name}
                        className="w-11 h-11 rounded object-cover border border-[var(--border-subtle)] shrink-0"
                      />
                    ) : (
                      <div className="w-11 h-11 rounded bg-[var(--accent-physics-soft)] text-[var(--accent-physics)] flex items-center justify-center shrink-0">
                        <FileText className="w-5 h-5" />
                      </div>
                    )}
                    <div className="min-w-0 flex-1">
                      <div className="text-[12.5px] font-medium truncate text-[var(--ink-primary)]">
                        {f.name}
                      </div>
                      <div className="text-[11px] text-[var(--ink-muted)]">
                        {f.kind.toUpperCase()} · {formatBytes(f.sizeBytes)}
                      </div>
                    </div>
                    <button
                      type="button"
                      onClick={() => removeFile(f.id)}
                      aria-label={`Remove ${f.name}`}
                      className="p-1.5 text-[var(--ink-faint)] hover:text-[var(--status-danger-ink)]"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Optional extra notes */}
          <div>
            <label
              htmlFor="sub-notes"
              className="block text-[12px] font-medium text-[var(--ink-secondary)] mb-1.5"
            >
              Quick Notes / What the Teacher Focused On (optional)
            </label>
            <textarea
              id="sub-notes"
              rows={3}
              value={studentNotes}
              onChange={(e) => setStudentNotes(e.target.value)}
              placeholder="e.g., Focused on circular motion banking sums #4–#9, skipped friction proof for next week..."
              className="w-full px-3 py-2 rounded-lg border border-[var(--border-strong)] bg-[var(--bg-surface)] text-[13px] text-[var(--ink-primary)] placeholder:text-[var(--ink-faint)]"
            />
          </div>

          {error && (
            <div className="p-3 rounded-lg bg-[var(--status-danger-bg)] border border-[var(--status-danger-border)] text-[12.5px] text-[var(--status-danger-ink)]">
              {error}
            </div>
          )}

          <button
            type="submit"
            disabled={analyzing || compressing}
            className="w-full inline-flex items-center justify-center gap-2 px-4 py-3 rounded-xl bg-[var(--btn-primary-bg)] text-[var(--btn-primary-ink)] text-[14px] font-semibold hover:bg-[var(--btn-primary-hover)] transition-colors disabled:opacity-60"
          >
            {analyzing ? (
              <>
                <Loader2 className="w-4 h-4 animate-spin" />
                Analyzing with Resource Book Context...
              </>
            ) : (
              <>
                <Sparkles className="w-4 h-4" />
                Analyze Work &amp; Generate Daily Quiz
              </>
            )}
          </button>
        </form>

        {/* Result Panel */}
        <aside className="lg:col-span-2 space-y-4">
          {!result ? (
            <div className="paper-card p-5 space-y-3">
              <h2 className="text-[14px] font-semibold text-[var(--ink-primary)]">
                What happens after submit
              </h2>
              <ol className="space-y-2.5 text-[13px] text-[var(--ink-secondary)] list-decimal list-inside leading-relaxed">
                <li>
                  Your phone photos are <strong>compressed locally</strong> to stay fast and keep ink sharp.
                </li>
                <li>
                  All pages + any PDF tute are analyzed <strong>together</strong> alongside the selected NIE unit&apos;s Resource Book context.
                </li>
                <li>
                  StudyTool outputs a <strong>LaTeX summary</strong>, worked-sum steps (for Physics/Maths), <strong>coverage gaps</strong>, and a daily quiz saved to your dashboard.
                </li>
              </ol>
              <div className="pt-3 border-t border-[var(--border-soft)] text-[12px] text-[var(--ink-muted)]">
                Original files are never blocked behind quizzes — you can always review past submissions from the dashboard.
              </div>
            </div>
          ) : (
            <div className="paper-card p-5 space-y-4">
              <div className="flex items-start justify-between gap-2">
                <div className="flex items-center gap-2 text-[var(--accent-physics-ink)]">
                  <CheckCircle2 className="w-5 h-5 shrink-0" />
                  <h2 className="text-[15px] font-semibold">Saved &amp; Analyzed</h2>
                </div>
                <span className="text-[11px] font-mono px-2 py-0.5 rounded bg-[var(--bg-muted)] text-[var(--ink-secondary)]">
                  {result.data.aiModel}
                </span>
              </div>

              {result.data.usedFallback && result.data.fallbackNotice && (
                <div className="p-3 rounded-lg bg-[var(--accent-chemistry-soft)] border border-[var(--accent-chemistry-border)] text-[12px] text-[var(--accent-chemistry-ink)]">
                  {result.data.fallbackNotice}
                </div>
              )}

              {result.data.legibilityWarnings.length > 0 && (
                <div className="p-3 rounded-lg bg-[var(--status-danger-bg)] border border-[var(--status-danger-border)] text-[12px] text-[var(--status-danger-ink)] space-y-1">
                  <div className="font-semibold flex items-center gap-1.5">
                    <AlertTriangle className="w-3.5 h-3.5" />
                    Photo legibility notes
                  </div>
                  <ul className="list-disc list-inside">
                    {result.data.legibilityWarnings.map((w) => (
                      <li key={w}>{w}</li>
                    ))}
                  </ul>
                </div>
              )}

              {result.data.detectedTopics.length > 0 && (
                <div className="flex flex-wrap gap-1.5">
                  {result.data.detectedTopics.map((t) => (
                    <span
                      key={t}
                      className="px-2 py-0.5 rounded-md bg-[var(--bg-muted)] text-[11.5px] font-medium text-[var(--ink-primary)]"
                    >
                      {t}
                    </span>
                  ))}
                </div>
              )}

              <div className="pt-2 border-t border-[var(--border-soft)]">
                <MathMarkdown content={result.data.summaryMd} />
              </div>

              {result.data.workedSumsMd && (
                <div className="pt-3 border-t border-[var(--border-soft)]">
                  <MathMarkdown content={result.data.workedSumsMd} />
                </div>
              )}

              {result.data.coverageGaps.length > 0 && (
                <div className="p-3 rounded-lg bg-[var(--bg-canvas)] border border-[var(--border-subtle)] text-[12.5px] text-[var(--ink-secondary)]">
                  <div className="font-semibold text-[var(--ink-primary)] mb-1">
                    Resource Book Coverage Check
                  </div>
                  <ul className="list-disc list-inside space-y-1">
                    {result.data.coverageGaps.map((gap) => (
                      <li key={gap}>
                        <MathMarkdown
                          content={gap}
                          className="inline [&>p]:inline [&>p]:m-0 text-[12.5px]"
                        />
                      </li>
                    ))}
                  </ul>
                </div>
              )}

              {result.quizId && (
                <Link
                  href={`/practice/quiz/${result.quizId}`}
                  className="w-full inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-[var(--accent-physics)] text-white text-[13.5px] font-semibold hover:opacity-90 transition-colors"
                >
                  Take Daily Quiz ({result.data.questions.length} Qs)
                  <ArrowRight className="w-4 h-4" />
                </Link>
              )}
            </div>
          )}
        </aside>
      </div>
    </div>
  );
}

export default function SubmitPage() {
  return (
    <Suspense fallback={<div className="text-[14px] text-[var(--ink-secondary)]">Loading uploader...</div>}>
      <SubmitPageInner />
    </Suspense>
  );
}
