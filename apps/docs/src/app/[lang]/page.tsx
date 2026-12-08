import type { Metadata } from "next";
import { HomeHero } from "@/components/home-hero";

export default async function LangHomePage({ params }: { params: Promise<{ lang: string }> }) {
  const { lang } = await params;
  return <HomeHero lang={lang} />;
}

export function generateStaticParams() {
  return [{ lang: "zh" }, { lang: "en" }];
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ lang: string }>;
}): Promise<Metadata> {
  const { lang } = await params;
  const isEn = lang === "en";

  return {
    title: isEn
      ? "Palm UI — Fluid React Primitives for Admin Consoles"
      : "Palm UI — 面向中后台的轻量流体组件库",
    description: isEn
      ? "Refined React primitives for PalmPay admin consoles, built on Base UI and Tailwind CSS v4."
      : "面向 PalmPay 中后台的轻量 React 组件库，基于 Base UI 与 Tailwind CSS v4。",
  };
}
