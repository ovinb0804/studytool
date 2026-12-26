import type { Metadata } from "next";
import { Plus_Jakarta_Sans, Newsreader, JetBrains_Mono } from "next/font/google";
import "katex/dist/katex.min.css";
import "./globals.css";
import { ThemeProvider } from "@/components/ThemeProvider";
import { StudyProvider } from "@/components/StudyContext";
import { AppShell } from "@/components/AppShell";

const jakarta = Plus_Jakarta_Sans({
  variable: "--font-jakarta",
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
});

const newsreader = Newsreader({
  variable: "--font-newsreader",
  subsets: ["latin"],
  weight: ["400", "500", "600"],
});

const jetbrains = JetBrains_Mono({
  variable: "--font-jetbrains",
  subsets: ["latin"],
  weight: ["400", "500"],
});

export const metadata: Metadata = {
  title: "StudyTool — GCE A/L Physical Science Companion",
  description:
    "Manage tuition timetables, analyze handwritten notes and Physics PDF tutes with AI, unlock Past A/L questions per unit, and practice Term Tests for Combined Mathematics, Physics, and Chemistry.",
};

// Apply persisted theme before first paint to prevent flash of wrong theme
const THEME_INIT_SCRIPT = `(function(){try{var t=localStorage.getItem('al-studytool-theme');if(t==='dark'||t==='night'||t==='light'){document.documentElement.setAttribute('data-theme',t);}}catch(e){}})();`;

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="en"
      suppressHydrationWarning
      className={`${jakarta.variable} ${newsreader.variable} ${jetbrains.variable} h-full antialiased`}
    >
      <head>
        <script dangerouslySetInnerHTML={{ __html: THEME_INIT_SCRIPT }} />
      </head>
      <body className="min-h-full flex flex-col">
        <ThemeProvider>
          <StudyProvider>
            <AppShell>{children}</AppShell>
          </StudyProvider>
        </ThemeProvider>
      </body>
    </html>
  );
}
