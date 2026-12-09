import { HeadContent, Outlet, Scripts, createRootRoute, useLocation } from "@tanstack/react-router";
import { SearchDialog } from "@/components/search-dialog";
import { ShortcutsDialog } from "@/components/shortcuts-dialog";
import { DocsSettingsProvider } from "@/lib/docs-settings";
import type { DocLocale } from "@/lib/docs-source";
import appCss from "@/styles/app.css?url";

const THEME_INIT_SCRIPT = `(function(){try{
var root=document.documentElement;
var s=JSON.parse(localStorage.getItem("palm-ui-docs-settings")||"{}");
var mode=s.appearance||"system";
var dark=mode==="dark"||(mode==="system"&&window.matchMedia("(prefers-color-scheme: dark)").matches);
root.classList.remove("light","dark");
root.classList.add(dark?"dark":"light");
root.style.colorScheme=dark?"dark":"light";
if(s.shape)root.setAttribute("data-pp-shape",s.shape);
if(s.surfaceStyle)root.setAttribute("data-ff-style",s.surfaceStyle);
root.setAttribute("data-size",s.density==="compact"?"compact":"default");
var t=JSON.parse(localStorage.getItem("palm-ui-theme")||"null");
if(t&&t.type==="preset"&&t.value){root.setAttribute("data-pp-theme",t.value);}
else if(t&&t.type==="custom"&&t.light){root.style.setProperty("--pp-accent",t.dual&&t.dark?"light-dark("+t.light+","+t.dark+")":t.light);}
}catch(e){}})();`;

export const Route = createRootRoute({
  head: () => ({
    meta: [
      { charSet: "utf-8" },
      { name: "viewport", content: "width=device-width, initial-scale=1" },
      { title: "Palm UI — @palmpay/ui" },
      {
        name: "description",
        content:
          "Lightweight React UI component library for PalmPay admin consoles built on Base UI and Tailwind CSS v4.",
      },
    ],
    links: [
      { rel: "stylesheet", href: appCss },
      { rel: "preconnect", href: "https://fonts.googleapis.com" },
      {
        rel: "preconnect",
        href: "https://fonts.gstatic.com",
        crossOrigin: "anonymous",
      },
      {
        rel: "stylesheet",
        href: "https://fonts.googleapis.com/css2?family=Inter:opsz,wght@14..32,300..700&family=JetBrains+Mono:wght@400;500;600&display=swap",
      },
    ],
  }),
  component: RootDocument,
});

function RootDocument() {
  const location = useLocation();
  const locale: DocLocale = location.pathname.startsWith("/en") ? "en" : "zh";

  return (
    <html lang={locale === "en" ? "en" : "zh-CN"} suppressHydrationWarning>
      <head>
        <HeadContent />
        <script dangerouslySetInnerHTML={{ __html: THEME_INIT_SCRIPT }} />
      </head>
      <body className="min-h-dvh bg-[var(--ff-bg)] text-[var(--ff-fg)] antialiased">
        <DocsSettingsProvider locale={locale}>
          <Outlet />
          <SearchDialog locale={locale} />
          <ShortcutsDialog locale={locale} />
        </DocsSettingsProvider>
        <Scripts />
      </body>

    </html>
  );
}
