import { createFileRoute } from "@tanstack/react-router";
import { HomeHero } from "@/components/home-hero";

export const Route = createFileRoute("/$lang/")({
  head: ({ params }) => ({
    meta: [
      {
        title: params.lang === "en" ? "Palm UI — AI-Ready Design System" : "Palm UI — 中后台组件库",
      },
    ],
  }),
  component: HomePage,
});

function HomePage() {
  const { lang } = Route.useParams();
  return <HomeHero lang={lang === "en" ? "en" : "zh"} />;
}
