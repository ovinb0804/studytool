"use client";

import React, { useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  BookOpen,
  CalendarDays,
  Camera,
  GraduationCap,
  Home,
  Library,
  LogIn,
  Menu,
  X,
} from "lucide-react";
import { useStudy } from "./StudyContext";

const NAV_ITEMS = [
  { href: "/", label: "Today", icon: Home },
  { href: "/timetable", label: "Timetable", icon: CalendarDays },
  { href: "/submit", label: "Submit Work", icon: Camera, showPending: true },
  { href: "/syllabus", label: "Syllabus & Units", icon: BookOpen },
  { href: "/practice", label: "Practice & Term Tests", icon: GraduationCap },
  { href: "/library", label: "Resource Library", icon: Library },
];

export function AppShell({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const { state, pendingCount, hydrated } = useStudy();
  const [mobileOpen, setMobileOpen] = useState(false);

  if (pathname === "/login") {
    return <>{children}</>;
  }

  return (
    <div className="min-h-screen flex bg-[#FAF9F6] text-[#1A1D21]">
      {/* Desktop Sidebar Rail */}
      <aside className="hidden lg:flex lg:flex-col lg:w-64 lg:shrink-0 border-r border-[#E7E4DC] bg-[#F5F3EE] sticky top-0 h-screen">
        <div className="px-6 pt-6 pb-5 border-b border-[#E7E4DC]/80">
          <Link href="/" className="flex items-center gap-2.5 group">
            <div className="w-8 h-8 rounded-lg bg-[#1A2433] text-[#FAF9F6] flex items-center justify-center font-serif text-base font-semibold tracking-tight">
              A/L
            </div>
            <div>
              <div className="font-semibold text-[15px] tracking-tight text-[#1A1D21] leading-none">
                StudyTool
              </div>
              <div className="text-[11px] text-[#6B7280] mt-1 leading-none">
                Physical Science · EN
              </div>
            </div>
          </Link>
        </div>

        <nav className="flex-1 px-3 py-4 space-y-1 overflow-y-auto" aria-label="Main navigation">
          {NAV_ITEMS.map((item) => {
            const Icon = item.icon;
            const active =
              item.href === "/"
                ? pathname === "/"
                : pathname.startsWith(item.href);

            return (
              <Link
                key={item.href}
                href={item.href}
                className={`flex items-center justify-between px-3 py-2.5 rounded-lg text-[13.5px] font-medium transition-colors ${
                  active
                    ? "bg-[#FFFFFF] text-[#1A1D21] shadow-[0_1px_2px_rgba(26,29,33,0.06)] border border-[#E7E4DC]"
                    : "text-[#565D67] hover:text-[#1A1D21] hover:bg-[#ECE9E1]/60 border border-transparent"
                }`}
              >
                <span className="flex items-center gap-2.5">
                  <Icon className="w-4 h-4 shrink-0" strokeWidth={active ? 2.1 : 1.75} />
                  {item.label}
                </span>
                {item.showPending && hydrated && pendingCount > 0 && (
                  <span
                    className="inline-flex items-center justify-center min-w-[20px] h-5 px-1.5 rounded-full text-[11px] font-semibold bg-[#B45309]/12 text-[#8F4008]"
                    title={`${pendingCount} class submission${pendingCount === 1 ? "" : "s"} pending`}
                  >
                    {pendingCount}
                  </span>
                )}
              </Link>
            );
          })}
        </nav>

        <div className="p-4 border-t border-[#E7E4DC]/80">
          {state.user ? (
            <Link
              href="/login"
              className="flex items-center gap-2.5 px-2.5 py-2 rounded-lg hover:bg-[#ECE9E1]/70 transition-colors"
            >
              <div className="w-7 h-7 rounded-full bg-[#274C77] text-white text-xs font-semibold flex items-center justify-center shrink-0">
                {state.user.fullName.charAt(0).toUpperCase()}
              </div>
              <div className="min-w-0 flex-1">
                <div className="text-[12.5px] font-semibold text-[#1A1D21] truncate">
                  {state.user.fullName}
                </div>
                <div className="text-[11px] text-[#6B7280] truncate">
                  {state.user.provider === "google" ? "Google Account" : "Local Preview"}
                </div>
              </div>
            </Link>
          ) : (
            <Link
              href="/login"
              className="flex items-center justify-center gap-2 w-full px-3 py-2 rounded-lg bg-[#1A2433] text-white text-[13px] font-medium hover:bg-[#243247] transition-colors"
            >
              <LogIn className="w-4 h-4" />
              Sign in with Google
            </Link>
          )}
        </div>
      </aside>

      {/* Mobile Header + Drawer */}
      <div className="flex-1 flex flex-col min-w-0">
        <header className="lg:hidden sticky top-0 z-30 flex items-center justify-between px-4 h-14 border-b border-[#E7E4DC] bg-[#FAF9F6]/95 backdrop-blur">
          <Link href="/" className="flex items-center gap-2">
            <div className="w-7 h-7 rounded-md bg-[#1A2433] text-white flex items-center justify-center font-serif text-xs font-semibold">
              A/L
            </div>
            <span className="font-semibold text-[15px] tracking-tight">StudyTool</span>
          </Link>

          <div className="flex items-center gap-2">
            <Link
              href="/submit"
              className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg border border-[#E7E4DC] bg-white text-[12px] font-medium text-[#1A1D21]"
            >
              <Camera className="w-3.5 h-3.5" />
              Submit
              {hydrated && pendingCount > 0 && (
                <span className="px-1.5 py-0.2 rounded-full text-[10px] font-semibold bg-[#B45309]/15 text-[#8F4008]">
                  {pendingCount}
                </span>
              )}
            </Link>
            <button
              type="button"
              onClick={() => setMobileOpen((v) => !v)}
              aria-label="Toggle menu"
              className="p-2 rounded-lg border border-[#E7E4DC] bg-white text-[#1A1D21]"
            >
              {mobileOpen ? <X className="w-4 h-4" /> : <Menu className="w-4 h-4" />}
            </button>
          </div>
        </header>

        {mobileOpen && (
          <div className="lg:hidden fixed inset-0 z-40 flex">
            <button
              type="button"
              aria-label="Close navigation"
              className="fixed inset-0 bg-black/25"
              onClick={() => setMobileOpen(false)}
            />
            <div className="relative z-50 w-72 max-w-[82vw] bg-[#F5F3EE] h-full border-r border-[#E7E4DC] p-4 flex flex-col">
              <div className="flex items-center justify-between pb-4 border-b border-[#E7E4DC]">
                <span className="font-semibold text-[15px]">StudyTool</span>
                <button
                  type="button"
                  onClick={() => setMobileOpen(false)}
                  aria-label="Close menu"
                  className="p-1.5 rounded-md hover:bg-[#E7E4DC]/50"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
              <nav className="flex-1 py-3 space-y-1">
                {NAV_ITEMS.map((item) => {
                  const Icon = item.icon;
                  const active =
                    item.href === "/"
                      ? pathname === "/"
                      : pathname.startsWith(item.href);
                  return (
                    <Link
                      key={item.href}
                      href={item.href}
                      onClick={() => setMobileOpen(false)}
                      className={`flex items-center justify-between px-3 py-2.5 rounded-lg text-[14px] font-medium ${
                        active
                          ? "bg-white text-[#1A1D21] border border-[#E7E4DC]"
                          : "text-[#565D67]"
                      }`}
                    >
                      <span className="flex items-center gap-2.5">
                        <Icon className="w-4 h-4" />
                        {item.label}
                      </span>
                      {item.showPending && hydrated && pendingCount > 0 && (
                        <span className="px-1.5 py-0.5 rounded-full text-[11px] font-semibold bg-[#B45309]/15 text-[#8F4008]">
                          {pendingCount}
                        </span>
                      )}
                    </Link>
                  );
                })}
              </nav>
              <Link
                href="/login"
                onClick={() => setMobileOpen(false)}
                className="flex items-center justify-center gap-2 w-full px-3 py-2.5 rounded-lg bg-[#1A2433] text-white text-[13.5px] font-medium"
              >
                <LogIn className="w-4 h-4" />
                {state.user ? "Account & Sign In" : "Sign in with Google"}
              </Link>
            </div>
          </div>
        )}

        <main className="flex-1 px-4 sm:px-6 lg:px-10 py-6 lg:py-8 max-w-6xl w-full mx-auto">
          {children}
        </main>
      </div>
    </div>
  );
}
