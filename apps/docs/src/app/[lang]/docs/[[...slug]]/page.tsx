import type { ComponentProps } from "react";
import { notFound } from "next/navigation";
import { AutoTypeTable } from "fumadocs-typescript/ui";
import defaultMdxComponents from "fumadocs-ui/mdx";
import { DocsBody, DocsDescription, DocsPage, DocsTitle } from "fumadocs-ui/page";
import { DemoBox } from "@/components/demo-box";
import * as buttonDemos from "@/components/demos/button-demos";
import { ThemeShowcase } from "@/components/demos/theme-demos";
import { TokenSwatches } from "@/components/demos/token-swatches";
import { source } from "@/lib/source";
import { typeGenerator } from "@/lib/type-generator";

function DocsAutoTypeTable(props: Omit<ComponentProps<typeof AutoTypeTable>, "generator">) {
  return <AutoTypeTable {...props} generator={typeGenerator} />;
}

export default async function Page({
  params,
}: {
  params: Promise<{ lang: string; slug?: string[] }>;
}) {
  const { lang, slug } = await params;
  const page = source.getPage(slug, lang);
  if (!page) notFound();

  const MDX = page.data.body;

  return (
    <DocsPage toc={page.data.toc}>
      <DocsTitle>{page.data.title}</DocsTitle>
      <DocsDescription>{page.data.description}</DocsDescription>
      <DocsBody>
        <MDX
          components={{
            ...defaultMdxComponents,
            DemoBox,
            ThemeShowcase,
            TokenSwatches,
            ...buttonDemos,
            AutoTypeTable: DocsAutoTypeTable,
          }}
        />
      </DocsBody>
    </DocsPage>
  );
}

export async function generateStaticParams() {
  return source.generateParams("slug", "lang");
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ lang: string; slug?: string[] }>;
}) {
  const { lang, slug } = await params;
  const page = source.getPage(slug, lang);
  if (!page) notFound();

  return {
    title: `${page.data.title} — Palm UI`,
    description: page.data.description,
  };
}
