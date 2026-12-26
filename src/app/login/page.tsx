"use client";

import React, { Suspense, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import Link from "next/link";
import { ArrowLeft, BookOpen, CheckCircle2, LogOut, Sparkles } from "lucide-react";
import { createSupabaseBrowserClient, isSupabaseConfigured } from "@/lib/supabase/client";
import { useStudy } from "@/components/StudyContext";
import { ThemeSwitcher } from "@/components/ThemeSwitcher";

function LoginInner() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const oauthError = searchParams.get("error");
  const { state, signInLocalPreview, signOut } = useStudy();
  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(
    oauthError
      ? oauthError === "auth_callback_failed"
        ? "Google sign-in could not be completed. Confirm the callback URL is added in Supabase Auth settings and try again."
        : oauthError
      : null
  );
  const configured = isSupabaseConfigured();

  async function handleGoogleSignIn() {
    setErrorMsg(null);
    const supabase = createSupabaseBrowserClient();
    if (!supabase) {
      setErrorMsg(
        "Supabase keys are not configured in .env.local / Vercel Environment Variables yet. Add NEXT_PUBLIC_SUPABASE_URL and NEXT_PUBLIC_SUPABASE_ANON_KEY to activate live Google Sign-In."
      );
      return;
    }
    setLoading(true);
    const redirectOrigin =
      process.env.NEXT_PUBLIC_SITE_URL?.replace(/\/$/, "") || window.location.origin;
    const { error } = await supabase.auth.signInWithOAuth({
      provider: "google",
      options: {
        redirectTo: `${redirectOrigin}/auth/callback`,
        queryParams: {
          prompt: "select_account",
        },
      },
    });
    if (error) {
      setErrorMsg(error.message);
      setLoading(false);
    }
  }

  return (
    <div className="min-h-screen bg-[var(--bg-canvas)] text-[var(--ink-primary)] flex flex-col items-center justify-center px-4 py-12">
      <div className="w-full max-w-md">
        <div className="flex items-center justify-between mb-6">
          <Link
            href="/"
            className="inline-flex items-center gap-1.5 text-[13px] font-medium text-[var(--ink-secondary)] hover:text-[var(--ink-primary)]"
          >
            <ArrowLeft className="w-4 h-4" />
            Back to StudyTool
          </Link>
          <ThemeSwitcher compact />
        </div>

        <div className="paper-card p-8">
          <div className="flex items-center gap-3 mb-6">
            <div className="w-10 h-10 rounded-xl bg-[var(--btn-primary-bg)] text-[var(--btn-primary-ink)] flex items-center justify-center font-serif text-lg font-semibold">
              A/L
            </div>
            <div>
              <h1 className="font-serif text-2xl font-medium tracking-tight text-[var(--ink-primary)] leading-none">
                StudyTool
              </h1>
              <p className="text-[12.5px] text-[var(--ink-secondary)] mt-1">
                Physical Science · English Medium
              </p>
            </div>
          </div>

          <p className="text-[14px] text-[var(--ink-secondary)] leading-relaxed mb-6">
            Sign in with Google to save your weekly tuition timetable, daily class note
            analyses, unit completions, Past A/L progress, and Term Test scores.
          </p>

          {state.user && (
            <div className="mb-5 p-3.5 rounded-xl bg-[var(--accent-physics-soft)] border border-[var(--accent-physics-border)] flex items-center justify-between gap-3">
              <div className="flex items-center gap-2.5 min-w-0">
                {state.user.avatarUrl ? (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img
                    src={state.user.avatarUrl}
                    alt={state.user.fullName}
                    className="w-7 h-7 rounded-full object-cover shrink-0 border border-[var(--accent-physics-border)]"
                  />
                ) : (
                  <CheckCircle2 className="w-4 h-4 text-[var(--accent-physics)] shrink-0" />
                )}
                <div className="min-w-0">
                  <div className="text-[13px] font-semibold text-[var(--accent-physics-ink)] truncate">
                    {state.user.fullName}
                  </div>
                  <div className="text-[11.5px] text-[var(--accent-physics)] truncate">
                    {state.user.provider === "google" ? state.user.email : "Local Preview Mode"}
                  </div>
                </div>
              </div>
              <button
                type="button"
                onClick={async () => {
                  await signOut();
                }}
                className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-[var(--bg-surface)] border border-[var(--accent-physics-border)] text-[12px] font-medium text-[var(--accent-physics-ink)] hover:bg-[var(--bg-muted)] shrink-0"
              >
                <LogOut className="w-3.5 h-3.5" />
                Sign out
              </button>
            </div>
          )}

          <button
            type="button"
            onClick={handleGoogleSignIn}
            disabled={loading}
            className="w-full flex items-center justify-center gap-3 px-4 py-3 rounded-xl border border-[var(--border-strong)] bg-[var(--bg-surface)] text-[14px] font-semibold text-[var(--ink-primary)] hover:bg-[var(--bg-hover)] transition-colors disabled:opacity-60"
          >
            <svg width="18" height="18" viewBox="0 0 24 24" aria-hidden="true">
              <path
                fill="#4285F4"
                d="M23.5 12.27c0-.85-.08-1.68-.22-2.48H12v4.69h6.45a5.5 5.5 0 0 1-2.39 3.61v3h3.87c2.26-2.08 3.57-5.15 3.57-8.82z"
              />
              <path
                fill="#34A853"
                d="M12 24c3.24 0 5.95-1.07 7.93-2.91l-3.87-3c-1.07.72-2.44 1.15-4.06 1.15-3.12 0-5.77-2.11-6.71-4.95H1.29v3.11A12 12 0 0 0 12 24z"
              />
              <path
                fill="#FBBC05"
                d="M5.29 14.29a7.2 7.2 0 0 1 0-4.58V6.6H1.29a12 12 0 0 0 0 10.8l4-3.11z"
              />
              <path
                fill="#EA4335"
                d="M12 4.76c1.76 0 3.34.61 4.58 1.8l3.44-3.44C17.95 1.19 15.24 0 12 0A12 12 0 0 0 1.29 6.6l4 3.11C6.23 6.87 8.88 4.76 12 4.76z"
              />
            </svg>
            {loading ? "Redirecting to Google..." : "Continue with Google"}
          </button>

          {!configured && (
            <p className="mt-2.5 text-[11.5px] text-[var(--ink-muted)] text-center">
              Supabase env vars not detected yet — add them to Vercel or{" "}
              <code className="font-mono text-[var(--ink-secondary)]">.env.local</code> to enable live OAuth.
            </p>
          )}

          {errorMsg && (
            <div className="mt-4 p-3 rounded-lg bg-[var(--accent-chemistry-soft)] border border-[var(--accent-chemistry-border)] text-[12.5px] text-[var(--accent-chemistry-ink)]">
              {errorMsg}
            </div>
          )}

          <div className="my-6 flex items-center gap-3">
            <div className="flex-1 h-px bg-[var(--border-subtle)]" />
            <span className="text-[11px] uppercase tracking-wider text-[var(--ink-muted)] font-medium">
              Prototype Preview
            </span>
            <div className="flex-1 h-px bg-[var(--border-subtle)]" />
          </div>

          <div className="space-y-2.5">
            <button
              type="button"
              onClick={() => {
                signInLocalPreview(false);
                router.push("/");
              }}
              className="w-full flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-[var(--btn-primary-bg)] text-[var(--btn-primary-ink)] text-[13.5px] font-medium hover:bg-[var(--btn-primary-hover)] transition-colors"
            >
              <Sparkles className="w-4 h-4" />
              Enter Preview with Sample Data
            </button>
            <button
              type="button"
              onClick={() => {
                signInLocalPreview(true);
                router.push("/timetable");
              }}
              className="w-full flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-[var(--bg-muted)] text-[var(--ink-primary)] text-[13.5px] font-medium hover:bg-[var(--bg-hover)] transition-colors"
            >
              <BookOpen className="w-4 h-4" />
              Start Fresh (Empty Timetable Setup)
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

export default function LoginPage() {
  return (
    <Suspense fallback={<div className="min-h-screen bg-[var(--bg-canvas)]" />}>
      <LoginInner />
    </Suspense>
  );
}
