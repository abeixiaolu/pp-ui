import type { ReactNode } from "react";
import { Inter, JetBrains_Mono } from "next/font/google";
import { defineI18nUI } from "fumadocs-ui/i18n";
import { RootProvider } from "fumadocs-ui/provider/next";
import { i18n } from "@/lib/i18n";

const inter = Inter({
  subsets: ["latin"],
  variable: "--font-inter",
  display: "swap",
});

const jetbrainsMono = JetBrains_Mono({
  subsets: ["latin"],
  variable: "--font-jetbrains-mono",
  display: "swap",
});

const { provider } = defineI18nUI(i18n, {
  zh: {
    displayName: "简体中文",
    search: "搜索文档",
    searchNoResult: "没有找到相关内容",
    toc: "本页目录",
    tocNoHeadings: "暂无目录",
    lastUpdate: "最后更新于",
    chooseLanguage: "切换语言",
    nextPage: "下一页",
    previousPage: "上一页",
    chooseTheme: "切换主题",
    editOnGithub: "编辑此页",
  },
  en: {
    displayName: "English",
  },
});

export default async function LangLayout({
  params,
  children,
}: {
  params: Promise<{ lang: string }>;
  children: ReactNode;
}) {
  const { lang } = await params;

  return (
    <html
      lang={lang}
      className={`${inter.variable} ${jetbrainsMono.variable}`}
      suppressHydrationWarning
    >
      <body className="flex min-h-screen flex-col">
        <RootProvider i18n={provider(lang)}>{children}</RootProvider>
      </body>
    </html>
  );
}
