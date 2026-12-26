import { NextResponse } from "next/server";
import { GoogleGenAI } from "@google/genai";
import { z } from "zod";
import { SUBJECTS } from "@/lib/subjects";
import type { SubjectId } from "@/lib/types";

const RequestSchema = z.object({
  subject: z.enum(["combined_maths", "physics", "chemistry"]),
  purpose: z.enum(["unit_unlock", "term_test"]),
  title: z.string(),
  paperFormat: z.enum(["mixed", "mcq", "structured"]).default("mixed"),
  count: z.number().int().min(1).max(10).default(4),
  units: z
    .array(
      z.object({
        id: z.string(),
        title: z.string(),
        resourceBookContext: z.string().default(""),
        questionStyles: z.array(z.string()).default([]),
      })
    )
    .min(1),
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
    body = RequestSchema.parse(await req.json());
  } catch {
    return NextResponse.json({ error: "Invalid quiz request." }, { status: 400 });
  }

  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) {
    return NextResponse.json({
      questions: [],
      usedFallback: true,
      fallbackNotice:
        "GEMINI_API_KEY is not configured yet. Using the pre-seeded Sri Lankan A/L question bank.",
    });
  }

  const subjectMeta = SUBJECTS[body.subject as SubjectId];
  const modelName = process.env.GEMINI_MODEL || "gemini-2.5-flash";
  const allowedUnitIds = body.units.map((u) => u.id);

  try {
    const ai = new GoogleGenAI({ apiKey });
    const unitsContext = body.units
      .map(
        (u) =>
          `- [${u.id}] ${u.title}\n  Styles: ${u.questionStyles.join(", ")}\n  Resource Book Context: ${u.resourceBookContext}`
      )
      .join("\n\n");

    const formatInstruction =
      body.paperFormat === "mcq"
        ? "Generate ONLY 5-option MCQs (options A-E)."
        : body.paperFormat === "structured"
        ? "Generate ONLY multi-part structured/essay exam questions with detailed marking scheme rubrics."
        : "Generate a realistic mix of 5-option MCQs and multi-part structured/essay questions.";

    const prompt = `You are a senior Sri Lankan G.C.E. (A/L) paper setter for ${subjectMeta.name} (English Medium).
Purpose: ${body.purpose === "term_test" ? "Term Test Mock Paper (strictly within the syllabus units listed below!)" : "Unit Completion Unlock Exam"}.
Title: ${body.title}
Question count: ${body.count}
Format rule: ${formatInstruction}

Subject Exam Style Guide:
${subjectMeta.questionStyleGuide}

Allowed Units & Resource Book Grounding:
${unitsContext}

CRITICAL: Every question must stay strictly inside the allowed units listed above and use exact Sri Lankan NIE conventions (g = 10 m s^-2 in Physics unless stated, mol dm^-3 in Chemistry, rigorous proofs in Combined Maths). Include clear step-by-step explanations on HOW to solve each question.

Return ONLY valid JSON:
{
  "questions": [
    {
      "unitId": "one of: ${allowedUnitIds.join(", ")}",
      "paperPart": "Paper I (MCQ) | Paper II Part A (Structured) | Paper II Part B (Essay)",
      "questionType": "mcq | structured",
      "difficulty": "easy | medium | hard",
      "marks": 1,
      "conceptTag": "Short concept name",
      "promptMd": "Markdown + LaTeX prompt",
      "options": ["Option A", "Option B", "Option C", "Option D", "Option E"],
      "correctOptionIndex": 0,
      "hintMd": "Helpful starting hint",
      "answerMd": "Exact final answer",
      "explanationMd": "Detailed step-by-step solution explanation"
    }
  ]
}`;

    const response = await ai.models.generateContent({
      model: modelName,
      contents: prompt,
      config: {
        responseMimeType: "application/json",
      },
    });

    const parsed = parseJsonSafe(response.text ?? "");
    const rawQuestions = Array.isArray(parsed?.questions) ? parsed.questions : [];
    const sourceType =
      body.purpose === "term_test" ? ("term_test_ai" as const) : ("unit_ai" as const);

    const questions = rawQuestions.map((item) => {
      const q = item as Record<string, unknown>;
      const isStructured = q.questionType === "structured";
      const unitId = allowedUnitIds.includes(String(q.unitId))
        ? String(q.unitId)
        : allowedUnitIds[0];

      return {
        sourceType,
        subject: body.subject,
        unitId,
        paperPart: String(
          q.paperPart || (isStructured ? "Paper II Part A (Structured)" : "Paper I (MCQ)")
        ),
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

    return NextResponse.json({ questions, aiModel: modelName });
  } catch (err) {
    console.error("Gemini generate-quiz error:", err);
    return NextResponse.json(
      { error: "Failed to generate questions with Gemini." },
      { status: 500 }
    );
  }
}
