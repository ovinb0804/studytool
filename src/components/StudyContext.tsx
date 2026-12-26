"use client";

import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
} from "react";
import type {
  AppUser,
  ClassSessionRecord,
  PastPaperRecord,
  Question,
  QuizAnswer,
  QuizSession,
  StudyStoreState,
  SubjectId,
  Submission,
  TimetableSlot,
  UnitStatus,
} from "@/lib/types";
import { buildDemoSeedState, buildFreshEmptyState } from "@/data/demo-seed";
import { toISODate } from "@/lib/subjects";
import { createSupabaseBrowserClient } from "@/lib/supabase/client";
import {
  loadRemoteUserData,
  syncAddTimetableSlot,
  syncClassSession,
  syncCustomResourceNote,
  syncDeleteTimetableSlot,
  syncUnitProgress,
} from "@/lib/supabase/sync";

const STORAGE_KEY = "al-studytool-state-v1";

export interface DerivedSessionItem {
  key: string;
  slot: TimetableSlot;
  sessionDate: string;
  isToday: boolean;
  record?: ClassSessionRecord;
  status: "pending" | "submitted" | "skipped";
}

interface StudyContextValue {
  state: StudyStoreState;
  hydrated: boolean;
  pendingCount: number;
  todaySessions: DerivedSessionItem[];
  backlogSessions: DerivedSessionItem[];
  signInLocalPreview: (fresh?: boolean) => void;
  signOut: () => Promise<void>;
  markOnboardingDone: () => void;
  addTimetableSlot: (slot: Omit<TimetableSlot, "id">) => void;
  updateTimetableSlot: (id: string, patch: Partial<Omit<TimetableSlot, "id">>) => void;
  deleteTimetableSlot: (id: string) => void;
  clearTimetable: () => void;
  skipClassSession: (slotId: string, sessionDate: string, reason?: string) => void;
  restoreClassSession: (slotId: string, sessionDate: string) => void;
  addSubmission: (
    submission: Omit<Submission, "id" | "submittedAt">,
    generatedQuestions?: Omit<Question, "id">[]
  ) => { submissionId: string; quizId?: string };
  setUnitStatus: (unitId: string, status: UnitStatus) => void;
  saveCustomResourceText: (unitId: string, text: string) => void;
  addQuestions: (questions: Omit<Question, "id">[]) => Question[];
  addPastPaper: (
    paper: Omit<PastPaperRecord, "id" | "uploadedAt">,
    importedQuestions?: Omit<Question, "id">[]
  ) => void;
  createQuizSession: (
    quiz: Omit<QuizSession, "id" | "startedAt" | "answers" | "score">
  ) => QuizSession;
  updateQuizAnswer: (quizId: string, questionId: string, answer: QuizAnswer) => void;
  completeQuiz: (quizId: string) => void;
  getQuizById: (quizId: string) => QuizSession | undefined;
  resetDemoData: () => void;
}

const StudyContext = createContext<StudyContextValue | null>(null);

function genId(prefix: string): string {
  if (typeof crypto !== "undefined" && crypto.randomUUID) {
    return `${prefix}-${crypto.randomUUID().slice(0, 8)}`;
  }
  return `${prefix}-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;
}

export function StudyProvider({ children }: { children: React.ReactNode }) {
  const [state, setState] = useState<StudyStoreState>(() => buildDemoSeedState());
  const [hydrated, setHydrated] = useState(false);

  // Hydrate from localStorage and listen to Supabase Google Auth changes
  useEffect(() => {
    let active = true;
    queueMicrotask(() => {
      if (!active) return;
      try {
        const raw = window.localStorage.getItem(STORAGE_KEY);
        if (raw) {
          const parsed = JSON.parse(raw) as StudyStoreState;
          if (parsed && Array.isArray(parsed.timetable) && Array.isArray(parsed.questions)) {
            setState(parsed);
          }
        }
      } catch {
        // Keep demo seed on corrupt storage
      } finally {
        if (active) setHydrated(true);
      }
    });

    const supabase = createSupabaseBrowserClient();
    if (!supabase) {
      return () => {
        active = false;
      };
    }

    const applyRemoteUser = async (supaUser: {
      id: string;
      email?: string | null;
      user_metadata?: Record<string, unknown>;
    }) => {
      if (!active) return;
      const appUser: AppUser = {
        id: supaUser.id,
        email: supaUser.email ?? "",
        fullName:
          (supaUser.user_metadata?.full_name as string | undefined) ||
          (supaUser.user_metadata?.name as string | undefined) ||
          supaUser.email?.split("@")[0] ||
          "Student",
        avatarUrl:
          (supaUser.user_metadata?.avatar_url as string | undefined) ||
          (supaUser.user_metadata?.picture as string | undefined),
        provider: "google",
        examYear: 2027,
      };
      setState((prev) => ({ ...prev, user: appUser }));

      const remote = await loadRemoteUserData(supaUser.id);
      if (!active || !remote) return;
      setState((prev) => ({
        ...prev,
        user: appUser,
        timetable: remote.timetable.length > 0 ? remote.timetable : prev.timetable,
        sessions: remote.sessions.length > 0 ? remote.sessions : prev.sessions,
        unitProgress:
          Object.keys(remote.unitProgress).length > 0
            ? remote.unitProgress
            : prev.unitProgress,
        customResourceText:
          Object.keys(remote.customResourceText).length > 0
            ? remote.customResourceText
            : prev.customResourceText,
      }));
    };

    supabase.auth.getUser().then(({ data }) => {
      if (data?.user) {
        void applyRemoteUser(data.user);
      }
    });

    const { data: authListener } = supabase.auth.onAuthStateChange((event, session) => {
      if (!active) return;
      if (event === "SIGNED_IN" && session?.user) {
        void applyRemoteUser(session.user);
      } else if (event === "SIGNED_OUT") {
        setState((prev) => ({ ...prev, user: null }));
      }
    });

    return () => {
      active = false;
      authListener.subscription.unsubscribe();
    };
  }, []);

  // Persist to localStorage
  useEffect(() => {
    if (!hydrated) return;
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch {
      try {
        const trimmed: StudyStoreState = {
          ...state,
          submissions: state.submissions.map((s) => ({
            ...s,
            mediaFiles: s.mediaFiles.map((m) => ({ ...m, dataUrl: undefined })),
          })),
        };
        window.localStorage.setItem(STORAGE_KEY, JSON.stringify(trimmed));
      } catch {
        // Ignore quota errors
      }
    }
  }, [state, hydrated]);

  // Compute expected sessions for today and last 5 days
  const { todaySessions, backlogSessions } = useMemo(() => {
    const today = new Date();
    const todayIso = toISODate(today);
    const todayList: DerivedSessionItem[] = [];
    const backlogList: DerivedSessionItem[] = [];

    for (let offset = 0; offset <= 5; offset++) {
      const d = new Date(today);
      d.setDate(today.getDate() - offset);
      const iso = toISODate(d);
      const dow = d.getDay();

      const matchingSlots = state.timetable
        .filter((s) => s.dayOfWeek === dow)
        .sort((a, b) => a.startTime.localeCompare(b.startTime));

      for (const slot of matchingSlots) {
        const record = state.sessions.find(
          (rec) => rec.slotId === slot.id && rec.sessionDate === iso
        );
        const item: DerivedSessionItem = {
          key: `${slot.id}__${iso}`,
          slot,
          sessionDate: iso,
          isToday: offset === 0,
          record,
          status: record?.status ?? "pending",
        };
        if (iso === todayIso) {
          todayList.push(item);
        } else if (item.status === "pending") {
          backlogList.push(item);
        }
      }
    }

    return { todaySessions: todayList, backlogSessions: backlogList };
  }, [state.timetable, state.sessions]);

  const pendingCount = useMemo(() => {
    const todayPending = todaySessions.filter((s) => s.status === "pending").length;
    return todayPending + backlogSessions.length;
  }, [todaySessions, backlogSessions]);

  const signInLocalPreview = useCallback((fresh = false) => {
    setState(
      fresh
        ? {
            ...buildFreshEmptyState(),
            user: {
              id: "local-preview-user",
              email: "student@preview.local",
              fullName: "A/L Student (Preview)",
              provider: "local_preview",
              examYear: 2027,
            },
          }
        : buildDemoSeedState()
    );
  }, []);

  const signOut = useCallback(async () => {
    const supabase = createSupabaseBrowserClient();
    if (supabase) {
      await supabase.auth.signOut().catch(() => {});
    }
    setState((prev) => ({ ...prev, user: null }));
  }, []);

  const markOnboardingDone = useCallback(() => {
    setState((prev) => ({ ...prev, hasSeenOnboarding: true }));
  }, []);

  const addTimetableSlot = useCallback(
    (slot: Omit<TimetableSlot, "id">) => {
      const localId = genId("slot");
      setState((prev) => ({
        ...prev,
        hasSeenOnboarding: true,
        timetable: [...prev.timetable, { ...slot, id: localId }],
      }));

      if (state.user?.provider === "google") {
        void syncAddTimetableSlot(state.user.id, slot).then((remoteId) => {
          if (!remoteId) return;
          setState((prev) => ({
            ...prev,
            timetable: prev.timetable.map((s) =>
              s.id === localId ? { ...s, id: remoteId } : s
            ),
          }));
        });
      }
    },
    [state.user]
  );

  const updateTimetableSlot = useCallback(
    (id: string, patch: Partial<Omit<TimetableSlot, "id">>) => {
      setState((prev) => ({
        ...prev,
        timetable: prev.timetable.map((s) => (s.id === id ? { ...s, ...patch } : s)),
      }));
    },
    []
  );

  const deleteTimetableSlot = useCallback(
    (id: string) => {
      setState((prev) => ({
        ...prev,
        timetable: prev.timetable.filter((s) => s.id !== id),
        sessions: prev.sessions.filter((sess) => sess.slotId !== id),
      }));
      if (state.user?.provider === "google") {
        void syncDeleteTimetableSlot(state.user.id, id);
      }
    },
    [state.user]
  );

  const clearTimetable = useCallback(() => {
    setState((prev) => ({
      ...prev,
      timetable: [],
      sessions: [],
    }));
  }, []);

  const skipClassSession = useCallback(
    (slotId: string, sessionDate: string, reason = "No class today") => {
      const slot = state.timetable.find((s) => s.id === slotId);
      setState((prev) => {
        const s = prev.timetable.find((item) => item.id === slotId);
        if (!s) return prev;
        const existingIdx = prev.sessions.findIndex(
          (r) => r.slotId === slotId && r.sessionDate === sessionDate
        );
        const nextRecord: ClassSessionRecord = {
          id: existingIdx >= 0 ? prev.sessions[existingIdx].id : `sess-${slotId}-${sessionDate}`,
          slotId,
          subject: s.subject,
          sessionDate,
          status: "skipped",
          skipReason: reason,
        };
        const nextSessions = [...prev.sessions];
        if (existingIdx >= 0) nextSessions[existingIdx] = nextRecord;
        else nextSessions.push(nextRecord);
        return { ...prev, sessions: nextSessions };
      });
      if (state.user?.provider === "google" && slot) {
        void syncClassSession(
          state.user.id,
          slotId,
          slot.subject,
          sessionDate,
          "skipped",
          { skipReason: reason }
        );
      }
    },
    [state.timetable, state.user]
  );

  const restoreClassSession = useCallback(
    (slotId: string, sessionDate: string) => {
      const slot = state.timetable.find((s) => s.id === slotId);
      setState((prev) => ({
        ...prev,
        sessions: prev.sessions.filter(
          (r) => !(r.slotId === slotId && r.sessionDate === sessionDate)
        ),
      }));
      if (state.user?.provider === "google" && slot) {
        void syncClassSession(
          state.user.id,
          slotId,
          slot.subject,
          sessionDate,
          "pending"
        );
      }
    },
    [state.timetable, state.user]
  );

  const addSubmission = useCallback(
    (
      submission: Omit<Submission, "id" | "submittedAt">,
      generatedQuestions?: Omit<Question, "id">[]
    ) => {
      const submissionId = genId("sub");
      let quizId: string | undefined;

      setState((prev) => {
        const newQuestions: Question[] = (generatedQuestions ?? []).map((q) => ({
          ...q,
          id: genId("q"),
          submissionId,
        }));

        let nextQuizzes = prev.quizzes;
        if (newQuestions.length > 0) {
          quizId = genId("quiz");
          const totalMarks = newQuestions.reduce((acc, q) => acc + (q.marks || 1), 0);
          const quiz: QuizSession = {
            id: quizId,
            title: `Daily Quiz · ${submission.title}`,
            kind: "daily_note",
            mode: "tutor",
            subject: submission.subject,
            unitIds: submission.unitId ? [submission.unitId] : [],
            questions: newQuestions,
            answers: {},
            score: 0,
            totalMarks,
            startedAt: new Date().toISOString(),
          };
          nextQuizzes = [quiz, ...prev.quizzes];
        }

        const newSub: Submission = {
          ...submission,
          id: submissionId,
          quizId,
          submittedAt: new Date().toISOString(),
        };

        const nextSessions = [...prev.sessions];
        if (submission.slotId) {
          const todayIso = toISODate(new Date());
          const targetDate =
            submission.sessionId?.match(/\d{4}-\d{2}-\d{2}$/)?.[0] ?? todayIso;
          const idx = nextSessions.findIndex(
            (r) => r.slotId === submission.slotId && r.sessionDate === targetDate
          );
          const record: ClassSessionRecord = {
            id: idx >= 0 ? nextSessions[idx].id : `sess-${submission.slotId}-${targetDate}`,
            slotId: submission.slotId,
            subject: submission.subject,
            sessionDate: targetDate,
            status: "submitted",
            unitId: submission.unitId,
            submissionId,
          };
          if (idx >= 0) nextSessions[idx] = record;
          else nextSessions.push(record);
        }

        const nextProgress = { ...prev.unitProgress };
        if (
          submission.unitId &&
          (!nextProgress[submission.unitId] ||
            nextProgress[submission.unitId] === "not_started")
        ) {
          nextProgress[submission.unitId] = "in_progress";
        }

        return {
          ...prev,
          submissions: [newSub, ...prev.submissions],
          sessions: nextSessions,
          unitProgress: nextProgress,
          questions: [...newQuestions, ...prev.questions],
          quizzes: nextQuizzes,
        };
      });

      if (state.user?.provider === "google" && submission.slotId) {
        const targetDate =
          submission.sessionId?.match(/\d{4}-\d{2}-\d{2}$/)?.[0] ??
          toISODate(new Date());
        void syncClassSession(
          state.user.id,
          submission.slotId,
          submission.subject,
          targetDate,
          "submitted",
          { unitId: submission.unitId }
        );
      }

      return { submissionId, quizId };
    },
    [state.user]
  );

  const setUnitStatus = useCallback(
    (unitId: string, status: UnitStatus) => {
      setState((prev) => ({
        ...prev,
        unitProgress: {
          ...prev.unitProgress,
          [unitId]: status,
        },
      }));
      if (state.user?.provider === "google") {
        void syncUnitProgress(state.user.id, unitId, status);
      }
    },
    [state.user]
  );

  const saveCustomResourceText = useCallback(
    (unitId: string, text: string) => {
      setState((prev) => ({
        ...prev,
        customResourceText: {
          ...prev.customResourceText,
          [unitId]: text,
        },
      }));
      if (state.user?.provider === "google") {
        void syncCustomResourceNote(state.user.id, unitId, text);
      }
    },
    [state.user]
  );

  const addQuestions = useCallback((questions: Omit<Question, "id">[]) => {
    const created: Question[] = questions.map((q) => ({ ...q, id: genId("q") }));
    setState((prev) => ({
      ...prev,
      questions: [...created, ...prev.questions],
    }));
    return created;
  }, []);

  const addPastPaper = useCallback(
    (
      paper: Omit<PastPaperRecord, "id" | "uploadedAt">,
      importedQuestions?: Omit<Question, "id">[]
    ) => {
      const createdQuestions: Question[] = (importedQuestions ?? []).map((q) => ({
        ...q,
        id: genId("q"),
      }));
      setState((prev) => ({
        ...prev,
        pastPapers: [
          {
            ...paper,
            id: genId("pp"),
            uploadedAt: toISODate(new Date()),
          },
          ...prev.pastPapers,
        ],
        questions: [...createdQuestions, ...prev.questions],
      }));
    },
    []
  );

  const createQuizSession = useCallback(
    (quiz: Omit<QuizSession, "id" | "startedAt" | "answers" | "score">) => {
      const created: QuizSession = {
        ...quiz,
        id: genId("quiz"),
        startedAt: new Date().toISOString(),
        answers: {},
        score: 0,
      };
      setState((prev) => ({
        ...prev,
        quizzes: [created, ...prev.quizzes],
      }));
      return created;
    },
    []
  );

  const updateQuizAnswer = useCallback(
    (quizId: string, questionId: string, answer: QuizAnswer) => {
      setState((prev) => ({
        ...prev,
        quizzes: prev.quizzes.map((quiz) => {
          if (quiz.id !== quizId) return quiz;
          const nextAnswers = {
            ...quiz.answers,
            [questionId]: { ...quiz.answers[questionId], ...answer },
          };
          const score = quiz.questions.reduce((sum, q) => {
            const ans = nextAnswers[q.id];
            if (!ans) return sum;
            if (q.questionType === "mcq") {
              return sum + (ans.selectedOptionIndex === q.correctOptionIndex ? q.marks : 0);
            }
            return sum + (ans.selfScore ?? 0);
          }, 0);
          return { ...quiz, answers: nextAnswers, score };
        }),
      }));
    },
    []
  );

  const completeQuiz = useCallback((quizId: string) => {
    setState((prev) => ({
      ...prev,
      quizzes: prev.quizzes.map((quiz) => {
        if (quiz.id !== quizId) return quiz;
        const score = quiz.questions.reduce((sum, q) => {
          const ans = quiz.answers[q.id];
          if (!ans) return sum;
          if (q.questionType === "mcq") {
            return sum + (ans.selectedOptionIndex === q.correctOptionIndex ? q.marks : 0);
          }
          return sum + (ans.selfScore ?? 0);
        }, 0);
        return {
          ...quiz,
          score,
          completedAt: new Date().toISOString(),
        };
      }),
    }));
  }, []);

  const getQuizById = useCallback(
    (quizId: string) => state.quizzes.find((q) => q.id === quizId),
    [state.quizzes]
  );

  const resetDemoData = useCallback(() => {
    setState(buildDemoSeedState());
  }, []);

  const value = useMemo<StudyContextValue>(
    () => ({
      state,
      hydrated,
      pendingCount,
      todaySessions,
      backlogSessions,
      signInLocalPreview,
      signOut,
      markOnboardingDone,
      addTimetableSlot,
      updateTimetableSlot,
      deleteTimetableSlot,
      clearTimetable,
      skipClassSession,
      restoreClassSession,
      addSubmission,
      setUnitStatus,
      saveCustomResourceText,
      addQuestions,
      addPastPaper,
      createQuizSession,
      updateQuizAnswer,
      completeQuiz,
      getQuizById,
      resetDemoData,
    }),
    [
      state,
      hydrated,
      pendingCount,
      todaySessions,
      backlogSessions,
      signInLocalPreview,
      signOut,
      markOnboardingDone,
      addTimetableSlot,
      updateTimetableSlot,
      deleteTimetableSlot,
      clearTimetable,
      skipClassSession,
      restoreClassSession,
      addSubmission,
      setUnitStatus,
      saveCustomResourceText,
      addQuestions,
      addPastPaper,
      createQuizSession,
      updateQuizAnswer,
      completeQuiz,
      getQuizById,
      resetDemoData,
    ]
  );

  return <StudyContext.Provider value={value}>{children}</StudyContext.Provider>;
}

export function useStudy() {
  const ctx = useContext(StudyContext);
  if (!ctx) throw new Error("useStudy must be used inside StudyProvider");
  return ctx;
}

export function subjectColorClass(subject: SubjectId) {
  if (subject === "physics") return "#0F766E";
  if (subject === "chemistry") return "#B45309";
  return "#274C77";
}
