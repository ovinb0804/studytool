"use client";

import React, { useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { ArrowLeft, BookOpen, CheckCircle2, LogOut, Sparkles } from "lucide-react";
import { createSupabaseBrowserClient, isSupabaseConfigured } from "@/lib/supabase/client";
import { useStudy } from "@/components/StudyContext";

export default function LoginPage() {
  const router = useRouter();
  const { state, signInLocalPreview, signOut } = useStudy();
  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const configured = isSupabaseConfigured();

  async function handleGoogleSignIn() {
    setErrorMsg(null);
    const supabase = createSupabaseBrowserClient();
    if (!supabase) {
      setErrorMsg(
        "Supabase keys are not configured in .env.local yet. Use Local Preview below to explore the prototype, or follow README setup to enable live Google OAuth."
      );
      return;
    }
    setLoading(true);
    const { error } = await supabase.auth.signInWithOAuth({
      provider: "google",
      options: {
        redirectTo: `${window.location.origin}/auth/callback`,
      },
    });
    if (error) {
      setErrorMsg(error.message);
      setLoading(false);
    }
  }

  return (
    <div className="min-h-screen bg-[#FAF9F6] flex flex-col items-center justify-center px-4 py-12">
      <div className="w-full max-w-md">
        <Link
          href="/"
          className="inline-flex items-center gap-1.5 text-[13px] font-medium text-[#565D67] hover:text-[#1A1D21] mb-6"
        >
          <ArrowLeft className="w-4 h-4" />
          Back to StudyTool
        </Link>

        <div className="paper-card p-8">
          <div className="flex items-center gap-3 mb-6">
            <div className="w-10 h-10 rounded-xl bg-[#1A2433] text-[#FAF9F6] flex items-center justify-center font-serif text-lg font-semibold">
              A/L
            </div>
            <div>
              <h1 className="font-serif text-2xl font-medium tracking-tight text-[#1A1D21] leading-none">
                StudyTool
              </h1>
              <p className="text-[12.5px] text-[#565D67] mt-1">
                Physical Science · English Medium
              </p>
            </div>
          </div>

          <p className="text-[14px] text-[#565D67] leading-relaxed mb-6">
            Sign in with Google to save your weekly tuition timetable, daily class note
            analyses, unit completions, Past A/L progress, and Term Test scores.
          </p>

          {state.user && (
            <div className="mb-5 p-3.5 rounded-xl bg-[#EDF7F5] border border-[#B9E1DA] flex items-center justify-between gap-3">
              <div className="flex items-center gap-2.5 min-w-0">
                <CheckCircle2 className="w-4 h-4 text-[#0F766E] shrink-0" />
                <div className="min-w-0">
                  <div className="text-[13px] font-semibold text-[#0D5C56] truncate">
                    {state.user.fullName}
                  </div>
                  <div className="text-[11.5px] text-[#0F766E]/80 truncate">
                    {state.user.provider === "google" ? "Signed in with Google" : "Local Preview Mode"}
                  </div>
                </div>
              </div>
              <button
                type="button"
                onClick={async () => {
                  await signOut();
                }}
                className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-white border border-[#B9E1DA] text-[12px] font-medium text-[#0D5C56] hover:bg-[#F7FCFB]"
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
            className="w-full flex items-center justify-center gap-3 px-4 py-3 rounded-xl border border-[#D5D0C5] bg-white text-[14px] font-semibold text-[#1A1D21] hover:bg-[#F5F3EE] transition-colors disabled:opacity-60"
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
            <p className="mt-2.5 text-[11.5px] text-[#7C828C] text-center">
              Supabase env vars not set yet — live OAuth activates once configured in{" "}
              <code className="font-mono text-[#565D67]">.env.local</code>.
            </p>
          )}

          {errorMsg && (
            <div className="mt-4 p-3 rounded-lg bg-[#FCF4EB] border border-[#EED2B0] text-[12.5px] text-[#8F4008]">
              {errorMsg}
            </div>
          )}

          <div className="my-6 flex items-center gap-3">
            <div className="flex-1 h-px bg-[#E7E4DC]" />
            <span className="text-[11px] uppercase tracking-wider text-[#7C828C] font-medium">
              Prototype Preview
            </span>
            <div className="flex-1 h-px bg-[#E7E4DC]" />
          </div>

          <div className="space-y-2.5">
            <button
              type="button"
              onClick={() => {
                signInLocalPreview(false);
                router.push("/");
              }}
              className="w-full flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-[#1A2433] text-white text-[13.5px] font-medium hover:bg-[#243247] transition-colors"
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
              className="w-full flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-[#F3F1EC] text-[#1A1D21] text-[13.5px] font-medium hover:bg-[#E7E4DC] transition-colors"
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
