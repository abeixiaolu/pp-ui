import type { ReactNode } from "react";
import { DocsLayout } from "fumadocs-ui/layouts/docs";
import { i18n } from "@/lib/i18n";
import { source } from "@/lib/source";

export default async function Layout({
  params,
  children,
}: {
  params: Promise<{ lang: string }>;
  children: ReactNode;
}) {
  const { lang } = await params;

  return (
    <DocsLayout
      tree={source.getPageTree(lang)}
      i18n={i18n}
      nav={{
        title: "PalmPay UI",
        url: `/${lang}/docs`,
      }}
    >
      {children}
    </DocsLayout>
  );
}
