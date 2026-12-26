import { NextResponse } from "next/server";
import { GoogleGenAI, type Part } from "@google/genai";
import { z } from "zod";
import { SUBJECTS } from "@/lib/subjects";
import { SEED_QUESTIONS } from "@/data/questions";
import type { SubjectId } from "@/lib/types";

const RequestSchema = z.object({
  subject: z.enum(["combined_maths", "physics", "chemistry"]),
  unitId: z.string().min(1),
  unitTitle: z.string().default(""),
  submissionMode: z.enum(["handwritten_notes", "pdf_and_sums", "worked_sums"]),
  title: z.string().default("Class Work"),
  studentNotes: z.string().default(""),
  resourceBookContext: z.string().default(""),
  files: z
    .array(
      z.object({
        name: z.string(),
        mimeType: z.string(),
        base64: z.string(),
        kind: z.enum(["image", "pdf"]),
      })
    )
    .default([]),
});

function parseJsonSafe(raw: string): Record<string, unknown> | null {
  try {
    return JSON.parse(raw) as Record<string, unknown>;
  } catch {
    const match = raw.match(/```(?:json)?\s*([\s\S]*?)```/);
    if (match?.[1]) {
      try {
        return JSON.parse(match[1]) as Record<string, unknown>;
      } catch {
        return null;
      }
    }
    return null;
  }
}

export async function POST(req: Request) {
  let body: z.infer<typeof RequestSchema>;
  try {
    const raw = await req.json();
    body = RequestSchema.parse(raw);
  } catch {
    return NextResponse.json(
      { error: "Invalid submission payload." },
      { status: 400 }
    );
  }

  const subjectMeta = SUBJECTS[body.subject as SubjectId];
  const apiKey = process.env.GEMINI_API_KEY;
  const modelName = process.env.GEMINI_MODEL || "gemini-2.5-flash";

  // Graceful Local Preview fallback when GEMINI_API_KEY is not configured yet
  if (!apiKey) {
    const unitQs = SEED_QUESTIONS.filter((q) => q.unitId === body.unitId);
    const fallbackQs = (unitQs.length > 0
      ? unitQs
      : SEED_QUESTIONS.filter((q) => q.subject === body.subject)
    )
      .slice(0, 2)
      .map((q) => ({
        sourceType: "daily_note" as const,
        subject: q.subject,
        unitId: body.unitId,
        paperPart: q.paperPart,
        questionType: q.questionType,
        difficulty: q.difficulty,
        marks: q.marks,
        promptMd: q.promptMd,
        options: q.options,
        correctOptionIndex: q.correctOptionIndex,
        hintMd: q.hintMd,
        answerMd: q.answerMd,
        explanationMd: q.explanationMd,
        conceptTag: q.conceptTag,
      }));

    return NextResponse.json({
      summaryMd: `### Preview Summary — ${body.title}\n- Received **${body.files.length} file(s)** (${body.submissionMode.replaceAll("_", " ")}) mapped to **${body.unitTitle || body.unitId}**.\n- *Add \`GEMINI_API_KEY\` to \`.env.local\` to enable live Gemini Vision OCR of handwritten notes, diagrams, and Physics PDF tutes.*${
        body.studentNotes
          ? `\n- **Your focus note:** ${body.studentNotes}`
          : ""
      }`,
      workedSumsMd:
        body.submissionMode !== "handwritten_notes"
          ? "### Worked Sums Breakdown (Preview)\nWhen `GEMINI_API_KEY` is configured, Gemini extracts each worked sum's **given values, chosen formula, substitution steps, and exam traps** directly from your uploaded photos/PDF."
          : "",
      detectedTopics: [body.unitTitle || subjectMeta.shortName, "Preview Analysis"],
      coverageGaps: [
        "Set GEMINI_API_KEY in .env.local to compare your uploaded pages against every NIE Resource Book learning outcome.",
      ],
      legibilityWarnings: [],
      suggestedUnitId: body.unitId,
      aiModel: "local-preview",
      usedFallback: true,
      fallbackNotice:
        "Preview mode: GEMINI_API_KEY is not configured yet, so a sample summary and unit-matched quiz were generated so you can test the full workflow.",
      questions: fallbackQs,
    });
  }

  try {
    const ai = new GoogleGenAI({ apiKey });
    const prompt = `You are an expert Sri Lankan G.C.E. (A/L) English-medium tutor for ${subjectMeta.name}.
The student just finished a tuition class and submitted ${body.files.length} file(s) using mode "${body.submissionMode}" (${body.title}).
${body.studentNotes ? `Student's note about what the teacher focused on: "${body.studentNotes}"` : ""}

Target Syllabus Unit: ${body.unitId} — ${body.unitTitle}
NIE Resource Book Context for this unit:
${body.resourceBookContext || "Standard Sri Lankan GCE A/L syllabus."}

Paper & Question Style Guide:
${subjectMeta.questionStyleGuide}

Analyze ALL attached images/PDFs together as one continuous lesson. Return ONLY valid JSON matching this exact shape (no markdown fences):
{
  "summaryMd": "Markdown string with ### headings, concise bullets, and KaTeX LaTeX ($...$ / $$...$$) summarizing the lesson clearly.",
  "workedSumsMd": "Markdown string breaking down any worked sums/problems solved in class step-by-step (empty string if pure theory notes).",
  "detectedTopics": ["3 to 5 concise topic tags"],
  "coverageGaps": ["0 to 3 subtopics/formulas from the Resource Book unit context that were NOT covered in these pages yet"],
  "legibilityWarnings": ["Any blurry/cropped/illegible page notes, or empty array"],
  "questions": [
    {
      "paperPart": "Paper I (MCQ) or Paper II Part A (Structured)",
      "questionType": "mcq or structured",
      "difficulty": "easy | medium | hard",
      "marks": 1,
      "conceptTag": "Short tag",
      "promptMd": "Question prompt using clean LaTeX",
      "options": ["Option A", "Option B", "Option C", "Option D", "Option E"],
      "correctOptionIndex": 0,
      "hintMd": "One concise hint without giving away the answer",
      "answerMd": "Final answer",
      "explanationMd": "Step-by-step how-to-solve explanation with LaTeX"
    }
  ]
}
Generate 4 high-quality questions (3 five-option A/L MCQs + 1 short structured question for Maths/Physics/Chemistry, matching the submitted lesson).`;

    const parts: Part[] = [{ text: prompt }];
    for (const file of body.files) {
      parts.push({
        inlineData: {
          mimeType: file.mimeType,
          data: file.base64,
        },
      });
    }

    const response = await ai.models.generateContent({
      model: modelName,
      contents: [{ role: "user", parts }],
      config: {
        responseMimeType: "application/json",
      },
    });

    const text = response.text ?? "";
    const parsed = parseJsonSafe(text);
    if (!parsed) {
      return NextResponse.json(
        { error: "AI returned an unreadable response. Please try again with clearer photos." },
        { status: 502 }
      );
    }

    const rawQuestions = Array.isArray(parsed.questions) ? parsed.questions : [];
    const normalizedQuestions = rawQuestions.map((item) => {
      const q = item as Record<string, unknown>;
      const isStructured = q.questionType === "structured";
      return {
        sourceType: "daily_note" as const,
        subject: body.subject,
        unitId: body.unitId,
        paperPart: String(q.paperPart || (isStructured ? "Paper II Part A" : "Paper I (MCQ)")),
        questionType: isStructured ? ("structured" as const) : ("mcq" as const),
        difficulty:
          q.difficulty === "easy" || q.difficulty === "hard"
            ? q.difficulty
            : ("medium" as const),
        marks: Number(q.marks) || (isStructured ? 10 : 1),
        conceptTag: q.conceptTag ? String(q.conceptTag) : undefined,
        promptMd: String(q.promptMd || ""),
        options:
          !isStructured && Array.isArray(q.options)
            ? q.options.slice(0, 5).map(String)
            : undefined,
        correctOptionIndex:
          !isStructured && typeof q.correctOptionIndex === "number"
            ? q.correctOptionIndex
            : 0,
        hintMd: q.hintMd ? String(q.hintMd) : undefined,
        answerMd: String(q.answerMd || ""),
        explanationMd: String(q.explanationMd || ""),
      };
    });

    return NextResponse.json({
      summaryMd: String(parsed.summaryMd || "Summary generated."),
      workedSumsMd: String(parsed.workedSumsMd || ""),
      detectedTopics: Array.isArray(parsed.detectedTopics)
        ? parsed.detectedTopics.map(String)
        : [],
      coverageGaps: Array.isArray(parsed.coverageGaps)
        ? parsed.coverageGaps.map(String)
        : [],
      legibilityWarnings: Array.isArray(parsed.legibilityWarnings)
        ? parsed.legibilityWarnings.map(String)
        : [],
      suggestedUnitId: body.unitId,
      aiModel: modelName,
      questions: normalizedQuestions,
    });
  } catch (err) {
    console.error("Gemini analyze error:", err);
    return NextResponse.json(
      {
        error:
          err instanceof Error
            ? `Gemini analysis error: ${err.message}`
            : "Failed to analyze submission with Gemini.",
      },
      { status: 500 }
    );
  }
}
