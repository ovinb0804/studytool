import { NextResponse } from "next/server";
import { GoogleGenAI } from "@google/genai";
import { z } from "zod";
import { SUBJECTS } from "@/lib/subjects";
import type { SubjectId } from "@/lib/types";

const RequestSchema = z.object({
  mode: z.enum(["resource_book", "past_paper"]),
  subject: z.enum(["combined_maths", "physics", "chemistry"]),
  unitId: z.string().optional(),
  unitTitle: z.string().optional(),
  year: z.number().int().optional(),
  paperLabel: z.string().optional(),
  availableUnits: z
    .array(z.object({ id: z.string(), title: z.string() }))
    .default([]),
  fileName: z.string(),
  mimeType: z.string().default("application/pdf"),
  base64: z.string(),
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
    return NextResponse.json({ error: "Invalid PDF import payload." }, { status: 400 });
  }

  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) {
    if (body.mode === "resource_book") {
      return NextResponse.json({
        extractedText: `[Uploaded PDF: ${body.fileName}] Add GEMINI_API_KEY to .env.local to automatically extract definitions, formulas, and learning outcomes from this Resource Book PDF.`,
        message:
          "Preview mode: Recorded PDF reference. Configure GEMINI_API_KEY in .env.local for full automatic Resource Book extraction.",
      });
    }
    return NextResponse.json({
      questions: [],
      message:
        "Preview mode: Past paper logged in library. Configure GEMINI_API_KEY in .env.local to automatically split and tag questions by unit.",
    });
  }

  const ai = new GoogleGenAI({ apiKey });
  const modelName = process.env.GEMINI_MODEL || "gemini-2.5-flash";
  const subjectMeta = SUBJECTS[body.subject as SubjectId];

  try {
    if (body.mode === "resource_book") {
      const response = await ai.models.generateContent({
        model: modelName,
        contents: [
          {
            role: "user",
            parts: [
              {
                text: `Extract a clean, dense Markdown + LaTeX reference digest of this Sri Lankan GCE A/L ${subjectMeta.name} NIE Resource Book PDF for unit "${body.unitTitle ?? body.unitId}". Include exact syllabus definitions, key laws/theorems, equations, constants, practical steps, and common exam notes. Keep it compact and authoritative (max ~1500 words).`,
              },
              {
                inlineData: { mimeType: body.mimeType, data: body.base64 },
              },
            ],
          },
        ],
      });

      const extractedText = response.text ?? "";
      return NextResponse.json({
        extractedText,
        message: `Extracted Resource Book reference from ${body.fileName} and attached to ${body.unitTitle ?? body.unitId}.`,
      });
    }

    // Past paper extraction & unit tagging
    const unitList = body.availableUnits
      .map((u) => `${u.id}: ${u.title}`)
      .join("\n");

    const response = await ai.models.generateContent({
      model: modelName,
      contents: [
        {
          role: "user",
          parts: [
            {
              text: `You are digitizing a Sri Lankan GCE A/L ${subjectMeta.name} past paper (${body.year ?? ""} ${body.paperLabel ?? ""}).
Extract up to 10 clear text/equation-based questions (skip diagram-only questions that require an image crop unless described accurately) and tag EACH question to the best matching unitId from:
${unitList}

Return ONLY valid JSON:
{
  "questions": [
    {
      "unitId": "exact id from list",
      "paperPart": "${body.paperLabel || "Paper I (MCQ)"}",
      "questionType": "mcq | structured",
      "difficulty": "easy | medium | hard",
      "marks": 1,
      "conceptTag": "Short tag",
      "promptMd": "Markdown + LaTeX question",
      "options": ["A", "B", "C", "D", "E"],
      "correctOptionIndex": 0,
      "hintMd": "Concise hint",
      "answerMd": "Official/derived answer",
      "explanationMd": "Clear step-by-step solution"
    }
  ]
}`,
            },
            {
              inlineData: { mimeType: body.mimeType, data: body.base64 },
            },
          ],
        },
      ],
      config: { responseMimeType: "application/json" },
    });

    const parsed = parseJsonSafe(response.text ?? "");
    const rawQuestions = Array.isArray(parsed?.questions) ? parsed.questions : [];
    const allowedIds = body.availableUnits.map((u) => u.id);

    const questions = rawQuestions.map((item) => {
      const q = item as Record<string, unknown>;
      const isStructured = q.questionType === "structured";
      const unitId = allowedIds.includes(String(q.unitId))
        ? String(q.unitId)
        : allowedIds[0];
      return {
        sourceType: "past_paper" as const,
        subject: body.subject,
        unitId,
        paperPart: String(q.paperPart || body.paperLabel || "Paper I (MCQ)"),
        questionType: isStructured ? ("structured" as const) : ("mcq" as const),
        difficulty:
          q.difficulty === "easy" || q.difficulty === "hard"
            ? q.difficulty
            : ("medium" as const),
        year: body.year,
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
      questions,
      message: `Extracted and unit-tagged ${questions.length} question(s) from ${body.fileName}.`,
    });
  } catch (err) {
    console.error("Gemini ingest-resource error:", err);
    return NextResponse.json(
      { error: "Failed to parse PDF with Gemini." },
      { status: 500 }
    );
  }
}
