import { Outlet, createFileRoute, redirect } from "@tanstack/react-router";

export const Route = createFileRoute("/$lang")({
  beforeLoad: ({ params }) => {
    if (params.lang !== "zh" && params.lang !== "en") {
      throw redirect({ to: "/$lang", params: { lang: "zh" } });
    }
  },
  component: LangLayout,
});

function LangLayout() {
  return <Outlet />;
}
