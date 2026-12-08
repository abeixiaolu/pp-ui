import { createFileRoute } from "@tanstack/react-router";
import { DocPageView } from "@/components/doc-page-view";
import { getDocPage, type DocLocale } from "@/lib/docs-source";

export const Route = createFileRoute("/$lang/docs/$")({
  head: ({ params }) => {
    const locale: DocLocale = params.lang === "en" ? "en" : "zh";
    const page = getDocPage(locale, params._splat ?? "");
    return {
      meta: [
        {
          title: page ? `${page.frontmatter.title} — Palm UI` : "Docs — Palm UI",
        },
        ...(page?.frontmatter.description
          ? [{ name: "description", content: page.frontmatter.description }]
          : []),
      ],
    };
  },
  component: DocsSplatPage,
});

function DocsSplatPage() {
  const { lang, _splat } = Route.useParams();
  return <DocPageView locale={lang === "en" ? "en" : "zh"} slug={_splat ?? ""} />;
}
