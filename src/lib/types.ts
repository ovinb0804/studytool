export type SubjectId = "combined_maths" | "physics" | "chemistry";

export type SubmissionMode = "handwritten_notes" | "pdf_and_sums" | "worked_sums";

export type SessionStatus = "pending" | "submitted" | "skipped";

export type UnitStatus = "not_started" | "in_progress" | "completed";

export type QuestionSourceType =
  | "daily_note"
  | "unit_ai"
  | "past_paper"
  | "term_test_ai";

export type QuestionType = "mcq" | "structured";

export type QuizMode = "tutor" | "exam";

export type QuizKind = "daily_note" | "unit_unlock" | "term_test";

export interface SyllabusUnit {
  id: string;
  subject: SubjectId;
  paperPart?: "Pure" | "Applied";
  unitNumber: number;
  title: string;
  grade: 12 | 13;
  termLabel: string;
  primaryTerm: 1 | 2 | 3;
  periods: number;
  competencyCode: string;
  learningOutcomes: string[];
  keyFormulas: string[];
  resourceBookSummary: string;
  resourceBookFullText?: string;
  questionStyles: string[];
  sortOrder: number;
}

export interface TimetableSlot {
  id: string;
  subject: SubjectId;
  className: string;
  teacherName: string;
  dayOfWeek: number; // 0 = Sunday .. 6 = Saturday
  startTime: string; // HH:MM
  endTime: string;   // HH:MM
  defaultMode: SubmissionMode;
}

export interface MediaAttachment {
  id: string;
  name: string;
  mimeType: string;
  sizeBytes: number;
  dataUrl?: string; // Preview/local storage thumbnail only
  kind: "image" | "pdf";
}

export interface ClassSessionRecord {
  id: string;
  slotId: string;
  subject: SubjectId;
  sessionDate: string; // YYYY-MM-DD
  status: SessionStatus;
  unitId?: string;
  skipReason?: string;
  submissionId?: string;
}

export interface Submission {
  id: string;
  sessionId?: string;
  slotId?: string;
  subject: SubjectId;
  unitId?: string;
  submissionMode: SubmissionMode;
  title: string;
  mediaFiles: MediaAttachment[];
  aiSummaryMd: string;
  workedSumsMd: string;
  detectedTopics: string[];
  coverageGaps: string[];
  legibilityWarnings: string[];
  studentNotes: string;
  aiModel: string;
  quizId?: string;
  submittedAt: string; // ISO string
}

export interface Question {
  id: string;
  sourceType: QuestionSourceType;
  subject: SubjectId;
  unitId: string;
  submissionId?: string;
  paperPart: string; // e.g., 'Paper I (MCQ)', 'Paper II Part A (Structured)'
  questionType: QuestionType;
  difficulty: "easy" | "medium" | "hard";
  year?: number;
  marks: number;
  promptMd: string;
  options?: string[]; // 5 options (A-E) for Sri Lankan A/L MCQs
  correctOptionIndex?: number;
  hintMd?: string;
  answerMd: string;
  explanationMd: string;
  conceptTag?: string;
}

export interface QuizAnswer {
  selectedOptionIndex?: number;
  structuredResponse?: string;
  selfScore?: number; // marks awarded for structured question self-check
  isCorrect?: boolean;
  revealed?: boolean;
  hintUsed?: boolean;
}

export interface QuizSession {
  id: string;
  title: string;
  kind: QuizKind;
  mode: QuizMode;
  subject: SubjectId;
  unitIds: string[];
  questions: Question[];
  answers: Record<string, QuizAnswer>;
  timeLimitMinutes?: number;
  score: number;
  totalMarks: number;
  startedAt: string;
  completedAt?: string;
  termPresetLabel?: string;
}

export interface PastPaperRecord {
  id: string;
  subject: SubjectId;
  year: number;
  paperLabel: string;
  questionCount: number;
  unitsCovered: string[];
  uploadedAt: string;
  sourceName: string;
}

export interface AppUser {
  id: string;
  email: string;
  fullName: string;
  avatarUrl?: string;
  provider: "google" | "local_preview";
  examYear: number;
}

export interface StudyStoreState {
  user: AppUser | null;
  hasSeenOnboarding: boolean;
  timetable: TimetableSlot[];
  sessions: ClassSessionRecord[];
  submissions: Submission[];
  unitProgress: Record<string, UnitStatus>;
  customResourceText: Record<string, string>;
  questions: Question[];
  quizzes: QuizSession[];
  pastPapers: PastPaperRecord[];
}
