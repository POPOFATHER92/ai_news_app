import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import { ClerkProvider } from "@clerk/nextjs";
import AuthGate from "@/components/AuthGate";
import Footer from "@/components/Footer";
import Header from "@/components/Header";
import "./globals.css";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "AI News Collector",
  description: "해외 AI 뉴스를 한국어로 요약해 보여주는 뉴스 수집기",
};

// 첫 페인트 전에 저장된 테마(없으면 OS 설정)를 <html>에 적용해 라이트→다크 깜빡임을 막는다.
// 키 이름은 components/ThemeToggle.tsx의 THEME_STORAGE_KEY와 같아야 한다.
const themeScript = `(function(){try{var t=localStorage.getItem("theme");var d=t?t==="dark":window.matchMedia("(prefers-color-scheme: dark)").matches;document.documentElement.classList.toggle("dark",d)}catch(e){}})()`;

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="ko"
      className={`${geistSans.variable} ${geistMono.variable} h-full antialiased`}
      // 인라인 스크립트가 하이드레이션 전에 dark 클래스를 붙이므로 class 불일치 경고를 끈다.
      suppressHydrationWarning
    >
      <head>
        <script dangerouslySetInnerHTML={{ __html: themeScript }} />
      </head>
      <body className="min-h-full flex flex-col font-sans">
        <ClerkProvider>
          <Header />
          <AuthGate>{children}</AuthGate>
          <Footer />
        </ClerkProvider>
      </body>
    </html>
  );
}
