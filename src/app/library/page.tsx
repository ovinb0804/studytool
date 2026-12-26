"use client";

import React, { useRef, useState } from "react";
import {
  BookOpen,
  CheckCircle2,
  FileText,
  Loader2,
  Upload,
} from "lucide-react";
import { useStudy } from "@/components/StudyContext";
import { SUBJECT_LIST, SUBJECTS } from "@/lib/subjects";
import { getUnitsBySubject } from "@/data/syllabus";
import { readFileAsBase64 } from "@/lib/compress-image";
import { isSupabaseConfigured } from "@/lib/supabase/client";
import type { Question, SubjectId } from "@/lib/types";

export default function LibraryPage() {
  const { state, saveCustomResourceText, addPastPaper } = useStudy();
  const supabaseReady = isSupabaseConfigured();

  // Resource Book Uploader
  const [rbSubject, setRbSubject] = useState<SubjectId>("physics");
  const [rbUnitId, setRbUnitId] = useState<string>(getUnitsBySubject("physics")[0].id);
  const [rbBusy, setRbBusy] = useState(false);
  const [rbMessage, setRbMessage] = useState<string | null>(null);
  const rbFileRef = useRef<HTMLInputElement>(null);

  // Past Paper Importer
  const [ppSubject, setPpSubject] = useState<SubjectId>("physics");
  const [ppYear, setPpYear] = useState<number>(2023);
  const [ppLabel, setPpLabel] = useState<string>("Paper I (MCQ)");
  const [ppBusy, setPpBusy] = useState(false);
  const [ppMessage, setPpMessage] = useState<string | null>(null);
  const ppFileRef = useRef<HTMLInputElement>(null);

  async function handleResourcePdf(file?: File) {
    if (!file) return;
    setRbBusy(true);
    setRbMessage(null);
    try {
      const read = await readFileAsBase64(file);
      const unit = getUnitsBySubject(rbSubject).find((u) => u.id === rbUnitId);
      const res = await fetch("/api/ingest-resource", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          mode: "resource_book",
          subject: rbSubject,
          unitId: rbUnitId,
          unitTitle: unit?.title ?? "",
          fileName: file.name,
          mimeType: read.mimeType,
          base64: read.base64,
        }),
      });
      const json = (await res.json()) as {
        extractedText?: string;
        message?: string;
        error?: string;
      };
      if (!res.ok) throw new Error(json.error || "Could not ingest Resource Book PDF.");
      if (json.extractedText) {
        saveCustomResourceText(rbUnitId, json.extractedText);
      }
      setRbMessage(
        json.message ||
          `Attached extracted Resource Book notes to ${unit?.title ?? rbUnitId}.`
      );
    } catch (err) {
      setRbMessage(err instanceof Error ? err.message : "Upload failed.");
    } finally {
      setRbBusy(false);
    }
  }

  async function handlePastPaperPdf(file?: File) {
    if (!file) return;
    setPpBusy(true);
    setPpMessage(null);
    try {
      const read = await readFileAsBase64(file);
      const units = getUnitsBySubject(ppSubject).map((u) => ({
        id: u.id,
        title: u.title,
      }));
      const res = await fetch("/api/ingest-resource", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          mode: "past_paper",
          subject: ppSubject,
          year: ppYear,
          paperLabel: ppLabel,
          availableUnits: units,
          fileName: file.name,
          mimeType: read.mimeType,
          base64: read.base64,
        }),
      });
      const json = (await res.json()) as {
        questions?: Omit<Question, "id">[];
        message?: string;
        error?: string;
      };
      if (!res.ok) throw new Error(json.error || "Could not import Past Paper PDF.");

      const imported = json.questions ?? [];
      addPastPaper(
        {
          subject: ppSubject,
          year: ppYear,
          paperLabel: ppLabel,
          questionCount: imported.length,
          unitsCovered: Array.from(new Set(imported.map((q) => q.unitId))),
          sourceName: file.name,
        },
        imported
      );
      setPpMessage(
        json.message ||
          `Imported ${imported.length} tagged question(s) from ${file.name}.`
      );
    } catch (err) {
      setPpMessage(err instanceof Error ? err.message : "Import failed.");
    } finally {
      setPpBusy(false);
    }
  }

  return (
    <div className="space-y-8">
      <header>
        <p className="text-[12.5px] font-medium text-[#7C828C] uppercase tracking-wide">
          AI Grounding &amp; Question Bank
        </p>
        <h1 className="font-serif text-[32px] leading-[1.15] tracking-tight text-[#1A1D21] mt-1">
          Resource Library
        </h1>
        <p className="text-[14px] text-[#565D67] mt-1.5 max-w-2xl">
          All 39 official NIE syllabus units come pre-seeded with Resource Book summaries, key formulas, and learning outcomes. Upload full NIE Resource Book PDFs or Past A/L Papers below to expand your AI context and unlockable question bank.
        </p>
      </header>

      {/* Pre-Seeded Status Strip */}
      <div className="grid sm:grid-cols-3 gap-4">
        {SUBJECT_LIST.map((id) => {
          const sub = SUBJECTS[id];
          const units = getUnitsBySubject(id);
          const customCount = units.filter((u) =>
            Boolean(state.customResourceText[u.id]?.trim())
          ).length;
          const qCount = state.questions.filter((q) => q.subject === id).length;

          return (
            <div key={id} className="paper-card p-4 space-y-2">
              <div className="flex items-center justify-between">
                <span
                  className="text-[11px] font-semibold px-2 py-0.5 rounded"
                  style={{ backgroundColor: sub.badgeBg, color: sub.accentText }}
                >
                  {sub.shortName}
                </span>
                <CheckCircle2 className="w-4 h-4 text-[#0F766E]" />
              </div>
              <div className="text-[15px] font-semibold text-[#1A1D21]">
                {units.length} Pre-Seeded Units
              </div>
              <div className="text-[12px] text-[#565D67]">
                {qCount} questions · {customCount} unit PDF excerpt{customCount === 1 ? "" : "s"} added
              </div>
            </div>
          );
        })}
      </div>

      {/* Importers */}
      <div className="grid lg:grid-cols-2 gap-6">
        {/* Resource Book PDF Ingestor */}
        <section className="paper-card p-5 sm:p-6 space-y-4">
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-lg bg-[#EDF7F5] text-[#0F766E] flex items-center justify-center">
              <BookOpen className="w-4 h-4" />
            </div>
            <div>
              <h2 className="text-[16px] font-semibold text-[#1A1D21]">
                Attach NIE Resource Book PDF
              </h2>
              <p className="text-[12.5px] text-[#565D67]">
                Chunks key definitions, equations &amp; laws into a unit for Gemini.
              </p>
            </div>
          </div>

          <div className="grid sm:grid-cols-2 gap-3">
            <select
              value={rbSubject}
              onChange={(e) => {
                const next = e.target.value as SubjectId;
                setRbSubject(next);
                setRbUnitId(getUnitsBySubject(next)[0].id);
              }}
              className="px-3 py-2 rounded-lg border border-[#D5D0C5] bg-white text-[13px]"
            >
              {SUBJECT_LIST.map((id) => (
                <option key={id} value={id}>
                  {SUBJECTS[id].name}
                </option>
              ))}
            </select>
            <select
              value={rbUnitId}
              onChange={(e) => setRbUnitId(e.target.value)}
              className="px-3 py-2 rounded-lg border border-[#D5D0C5] bg-white text-[13px]"
            >
              {getUnitsBySubject(rbSubject).map((u) => (
                <option key={u.id} value={u.id}>
                  U{u.unitNumber}: {u.title}
                </option>
              ))}
            </select>
          </div>

          <button
            type="button"
            disabled={rbBusy}
            onClick={() => rbFileRef.current?.click()}
            className="w-full inline-flex items-center justify-center gap-2 px-4 py-3 rounded-xl border border-dashed border-[#B9E1DA] bg-[#F4FAF8] hover:bg-[#E7F4F1] text-[13.5px] font-semibold text-[#0D5C56] disabled:opacity-60"
          >
            {rbBusy ? (
              <Loader2 className="w-4 h-4 animate-spin" />
            ) : (
              <Upload className="w-4 h-4" />
            )}
            {rbBusy ? "Extracting Resource Book..." : "Choose Resource Book PDF"}
          </button>
          <input
            ref={rbFileRef}
            type="file"
            accept="application/pdf"
            className="hidden"
            onChange={(e) => handleResourcePdf(e.target.files?.[0])}
          />
          {rbMessage && (
            <p className="text-[12.5px] text-[#565D67] bg-[#FAF9F6] border border-[#E7E4DC] p-3 rounded-lg">
              {rbMessage}
            </p>
          )}
        </section>

        {/* Past Paper PDF Importer */}
        <section className="paper-card p-5 sm:p-6 space-y-4">
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-lg bg-[#EEF3F8] text-[#274C77] flex items-center justify-center">
              <FileText className="w-4 h-4" />
            </div>
            <div>
              <h2 className="text-[16px] font-semibold text-[#1A1D21]">
                Import Past A/L Paper PDF
              </h2>
              <p className="text-[12.5px] text-[#565D67]">
                Extracts &amp; tags questions by syllabus unit for Unit Unlock &amp; Term Tests.
              </p>
            </div>
          </div>

          <div className="grid sm:grid-cols-3 gap-2.5">
            <select
              value={ppSubject}
              onChange={(e) => setPpSubject(e.target.value as SubjectId)}
              className="px-3 py-2 rounded-lg border border-[#D5D0C5] bg-white text-[13px]"
            >
              {SUBJECT_LIST.map((id) => (
                <option key={id} value={id}>
                  {SUBJECTS[id].shortName}
                </option>
              ))}
            </select>
            <input
              type="number"
              min={2010}
              max={2026}
              value={ppYear}
              onChange={(e) => setPpYear(Number(e.target.value))}
              className="px-3 py-2 rounded-lg border border-[#D5D0C5] bg-white text-[13px] font-mono"
            />
            <input
              type="text"
              value={ppLabel}
              onChange={(e) => setPpLabel(e.target.value)}
              placeholder="Paper I (MCQ)"
              className="px-3 py-2 rounded-lg border border-[#D5D0C5] bg-white text-[13px]"
            />
          </div>

          <button
            type="button"
            disabled={ppBusy}
            onClick={() => ppFileRef.current?.click()}
            className="w-full inline-flex items-center justify-center gap-2 px-4 py-3 rounded-xl border border-dashed border-[#C6D6E8] bg-[#F5F8FC] hover:bg-[#EAF1F9] text-[13.5px] font-semibold text-[#1E3A5F] disabled:opacity-60"
          >
            {ppBusy ? (
              <Loader2 className="w-4 h-4 animate-spin" />
            ) : (
              <Upload className="w-4 h-4" />
            )}
            {ppBusy ? "Parsing & Tagging Questions..." : "Choose Past Paper PDF"}
          </button>
          <input
            ref={ppFileRef}
            type="file"
            accept="application/pdf"
            className="hidden"
            onChange={(e) => handlePastPaperPdf(e.target.files?.[0])}
          />
          {ppMessage && (
            <p className="text-[12.5px] text-[#565D67] bg-[#FAF9F6] border border-[#E7E4DC] p-3 rounded-lg">
              {ppMessage}
            </p>
          )}
        </section>
      </div>

      {/* Imported Papers List */}
      <section className="space-y-3">
        <h2 className="text-[13px] font-semibold uppercase tracking-wider text-[#565D67]">
          Indexed Past Papers ({state.pastPapers.length})
        </h2>
        <div className="paper-card divide-y divide-[#EFECE5]">
          {state.pastPapers.map((p) => (
            <div
              key={p.id}
              className="px-4 py-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-2 text-[13px]"
            >
              <div>
                <div className="font-semibold text-[#1A1D21]">
                  {SUBJECTS[p.subject].name} · {p.year} {p.paperLabel}
                </div>
                <div className="text-[12px] text-[#7C828C]">{p.sourceName}</div>
              </div>
              <span className="font-mono text-[12px] text-[#565D67] shrink-0">
                {p.questionCount} Q{p.questionCount === 1 ? "" : "s"} ·{" "}
                {p.unitsCovered.join(", ")}
              </span>
            </div>
          ))}
        </div>
      </section>

      {/* Environment Status Card */}
      <section className="paper-card p-5 space-y-2">
        <h2 className="text-[14px] font-semibold text-[#1A1D21]">
          Backend &amp; AI Connection Status
        </h2>
        <p className="text-[13px] text-[#565D67]">
          <strong>Supabase Auth &amp; Database:</strong>{" "}
          {supabaseReady
            ? "Configured (Google OAuth active)"
            : "Local Preview Mode (add NEXT_PUBLIC_SUPABASE_URL and NEXT_PUBLIC_SUPABASE_ANON_KEY to .env.local for live Google Sign-In & cloud sync)"}
        </p>
        <p className="text-[12.5px] text-[#7C828C]">
          <strong>Gemini Multimodal Vision API:</strong> Runs via server routes{" "}
          <code className="font-mono">/api/analyze</code>,{" "}
          <code className="font-mono">/api/generate-quiz</code>, and{" "}
          <code className="font-mono">/api/ingest-resource</code>. Add{" "}
          <code className="font-mono">GEMINI_API_KEY</code> to{" "}
          <code className="font-mono">.env.local</code> to activate live image/PDF analysis.
        </p>
      </section>
    </div>
  );
}
