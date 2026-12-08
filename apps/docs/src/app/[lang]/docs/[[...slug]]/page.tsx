import { notFound } from "next/navigation";
import defaultMdxComponents from "fumadocs-ui/mdx";
import { DocsBody, DocsDescription, DocsPage, DocsTitle } from "fumadocs-ui/page";
import { ApiTable, type ApiTableProps } from "@/components/api-table";
import { DemoBox } from "@/components/demo-box";
import * as buttonDemos from "@/components/demos/button-demos";
import { ThemeShowcase } from "@/components/demos/theme-demos";
import { TokenSwatches } from "@/components/demos/token-swatches";
import { HomeHero, type HomeHeroProps } from "@/components/home-hero";
import { source } from "@/lib/source";

function ZhApiTable(props: Omit<ApiTableProps, "lang">) {
  return <ApiTable {...props} lang="zh" />;
}

function EnApiTable(props: Omit<ApiTableProps, "lang">) {
  return <ApiTable {...props} lang="en" />;
}

function ZhHomeHero(props: Omit<HomeHeroProps, "lang">) {
  return <HomeHero {...props} lang="zh" />;
}

function EnHomeHero(props: Omit<HomeHeroProps, "lang">) {
  return <HomeHero {...props} lang="en" />;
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
  const isHome = !slug || slug.length === 0;
  const LocalizedApiTable = lang === "en" ? EnApiTable : ZhApiTable;
  const LocalizedHomeHero = lang === "en" ? EnHomeHero : ZhHomeHero;

  return (
    <DocsPage toc={isHome ? [] : page.data.toc}>
      {!isHome && (
        <>
          <DocsTitle>{page.data.title}</DocsTitle>
          <DocsDescription>{page.data.description}</DocsDescription>
        </>
      )}
      <DocsBody>
        <MDX
          components={{
            ...defaultMdxComponents,
            DemoBox,
            ThemeShowcase,
            TokenSwatches,
            ...buttonDemos,
            HomeHero: LocalizedHomeHero,
            ApiTable: LocalizedApiTable,
            AutoTypeTable: LocalizedApiTable,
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
