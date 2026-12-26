import { RootDocument } from "#/modules/root-document";
import "@morph-css/kit/css";
import operonMorphCss from "@operonstudio/ui/dist/morphcss.css?url";
import operonCss from "@operonstudio/ui/dist/style.css?url";
import type { QueryClient } from "@tanstack/react-query";
import { createRootRouteWithContext } from "@tanstack/react-router";

interface MyRouterContext {
  queryClient: QueryClient;
}

export const Route = createRootRouteWithContext<MyRouterContext>()({
  head: () => ({
    meta: [
      {
        charSet: "utf-8",
      },
      {
        name: "viewport",
        content: "width=device-width, initial-scale=1",
      },
      // Everything here is behind sign-in. robots.txt lets crawlers in, or they
      // would never see this.
      { name: "robots", content: "noindex" },
      {
        title: "Operon Compose",
      },
    ],
    links: [
      { rel: "icon", type: "image/svg+xml", href: "/favicon.svg" },
      { rel: "apple-touch-icon", href: "/apple-touch-icon.png" },
      {
        rel: "preload",
        as: "style",
        href: operonCss,
      },
      {
        rel: "preload",
        as: "style",
        href: operonMorphCss,
      },
      {
        rel: "stylesheet",
        href: operonCss,
      },
      {
        rel: "stylesheet",
        href: operonMorphCss,
      },
    ],
  }),
  shellComponent: RootDocument,
});
