import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import {
  Outlet,
  createRootRouteWithContext,
  useRouter,
  HeadContent,
  Scripts,
  type ErrorComponentProps,
} from "@tanstack/react-router";
import { useEffect, type ReactNode } from "react";

import appCss from "../styles.css?url";
import phoneCss from "../styles/phone.css?url";
import motionCss from "../styles/motion.css?url";
import { reportLovableError } from "../lib/lovable-error-reporting";
import { SELF_REPAIR_SCRIPT } from "../lib/self-repair";
import { MOTION_RUNTIME } from "../lib/motion";
import { Header, Footer, MobileBar, PageNotFound } from "@/components/showcase/shared";
import { SITE } from "@/data/projects";
import { FelicityBot } from "@/components/felicitybot/FelicityBot";
import { SiteAnalytics } from "@/components/SiteAnalytics";
import { LOCALE_META, localeFromHref, localizePath, type Locale } from "@/i18n/locales";
import { tFor, useLocale, useT } from "@/i18n/messages";

function ErrorComponent({ error, reset }: ErrorComponentProps) {
  console.error(error);
  const router = useRouter();
  const t = useT();
  useEffect(() => {
    reportLovableError(error, { boundary: "tanstack_root_error_component" });
  }, [error]);

  return (
    <div className="flex min-h-screen items-center justify-center bg-background px-4">
      <div className="max-w-md text-center">
        <h1 className="text-xl font-semibold tracking-tight text-foreground">
          {t("This page didn't load")}
        </h1>
        <p className="mt-2 text-sm text-muted-foreground">
          {t("Something went wrong on our end. You can try refreshing or head back home.")}
        </p>
        <div className="mt-6 flex flex-wrap justify-center gap-2">
          <button
            onClick={() => {
              router.invalidate();
              reset();
            }}
            className="inline-flex items-center justify-center rounded-md bg-primary px-4 py-2 text-sm font-medium text-primary-foreground transition-colors hover:bg-primary/90"
          >
            {t("Try again")}
          </button>
          <a
            href={localizePath("/", t.locale)}
            className="inline-flex items-center justify-center rounded-md border border-input bg-background px-4 py-2 text-sm font-medium text-foreground transition-colors hover:bg-accent"
          >
            {t("Go home")}
          </a>
        </div>
      </div>
    </div>
  );
}

export const Route = createRootRouteWithContext<{ queryClient: QueryClient }>()({
  // The language of the page, from its address (/ar/…, /zh/…); every route head reads it as match.context.locale.
  beforeLoad: ({ location }): { locale: Locale } => ({ locale: localeFromHref(location.publicHref) }),
  head: ({ match }) => { const t = tFor(match.context.locale); return {
    meta: [
      { charSet: "utf-8" },
      { name: "viewport", content: "width=device-width, initial-scale=1, viewport-fit=cover" },
      { name: "mobile-web-app-capable", content: "yes" },
      { name: "apple-mobile-web-app-capable", content: "yes" },
      { name: "apple-mobile-web-app-status-bar-style", content: "default" },
      { name: "apple-mobile-web-app-title", content: "Creek Harbour" },
      { title: "DXB Creek Harbour" },
      { name: "description", content: t("An independent showcase of Dubai Creek Harbour homes, with Emaar's published prices and the sales and rents registered with the Dubai Land Department.") },
      { property: "og:type", content: "website" },
      { property: "og:site_name", content: "DXB Creek Harbour" },
      { name: "twitter:card", content: "summary_large_image" },
      { name: "theme-color", content: "#0E2A3B" },
      // Search results may show the page's large photo and a full-length snippet. A page that sets its own robots tag (/leads, a missing project: noindex) replaces this one.
      { name: "robots", content: "max-image-preview:large, max-snippet:-1, max-video-preview:-1" },
      { name: "msvalidate.01", content: "86458ACC65973CBD6F04AAC984E27D05" },
      ...(SITE.googleSiteVerification ? [{ name: "google-site-verification", content: SITE.googleSiteVerification }] : []),
    ],
    links: [
      {
        rel: "stylesheet",
        href: appCss,
      },
      // The phone app layer: render-blocking on phones only; tablets and computers fetch it without waiting for it.
      { rel: "stylesheet", href: phoneCss, media: "(max-width: 640px)" },
      // Motion (src/styles/motion.css): the glass header, the progress line, reveals and the home page's film.
      { rel: "stylesheet", href: motionCss },
      { rel: "icon", href: "/favicon.ico?v=dhow", sizes: "32x32" },
      { rel: "icon", href: "/favicon.svg?v=dhow", type: "image/svg+xml" },
      { rel: "apple-touch-icon", href: "/apple-touch-icon.png?v=dhow" },
      // Installed from an Arabic or Chinese page, the app opens in that language (public/site.ar.webmanifest, site.zh.webmanifest).
      { rel: "manifest", href: t.locale === "en" ? "/site.webmanifest" : `/site.${t.locale}.webmanifest` },

      // Fonts are self-hosted (public/fonts, declared in styles.css); preload the two every page needs first.
      { rel: "preload", as: "font", type: "font/woff2", href: "/fonts/inter-latin.woff2", crossOrigin: "anonymous" },
      { rel: "preload", as: "font", type: "font/woff2", href: "/fonts/cormorant-garamond-latin.woff2", crossOrigin: "anonymous" },
    ],
    // Installable on phones: the service worker caches images and build assets; pages always come from the network first.
    scripts: [
      // The motion runtime (src/lib/motion.ts): before the first paint and before hydration it marks html[data-motion]
      // when motion is allowed, and it plays the reveals. Nothing is hidden without it.
      { children: MOTION_RUNTIME },
      // updateViaCache "none": the browser always checks for a new sw.js, so a fix to it reaches every visitor on their next visit.
      { children: "if('serviceWorker' in navigator){addEventListener('load',function(){navigator.serviceWorker.register('/sw.js',{updateViaCache:'none'}).catch(function(){})})}" },
      // Self-repair: if a build file fails to load (a bad saved copy) or the design is missing, fetch the page's build
      // files again past the browser's saved copies and reload once (src/lib/self-repair.ts).
      { children: SELF_REPAIR_SCRIPT },
    ],
  }; },
  shellComponent: RootShell,
  component: RootComponent,
  notFoundComponent: PageNotFound,
  errorComponent: ErrorComponent,
});

function RootShell({ children }: { children: ReactNode }) {
  const locale = useLocale();
  return (
    <html lang={LOCALE_META[locale].htmlLang} dir={LOCALE_META[locale].dir}>
      <head>
        <HeadContent />
      </head>
      <body>
        {children}
        <Scripts />
      </body>
    </html>
  );
}

function RootComponent() {
  const { queryClient } = Route.useRouteContext();

  return (
    <QueryClientProvider client={queryClient}>
      {/* Required: nested routes render here. Removing <Outlet /> breaks all child routes. */}
      <Header />
      {/* The brass line that fills as the page is read (src/styles/motion.css; decorative). */}
      <div id="dxbch-progress" className="dxbch-progress" aria-hidden="true" />
      <Outlet />
      <Footer />
      <MobileBar />
      <FelicityBot />
      <SiteAnalytics />
    </QueryClientProvider>
  );
}
