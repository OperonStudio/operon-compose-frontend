import { AuthProvider, RequireAuth } from "@operonstudio/auth";
import {
  ErrorState,
  LoadingScreen,
  Toaster,
  TopProgressBar,
} from "@operonstudio/ui";
import { TanStackDevtools } from "@tanstack/react-devtools";
import { HeadContent, Scripts, useLocation } from "@tanstack/react-router";
import { TanStackRouterDevtoolsPanel } from "@tanstack/react-router-devtools";
import { useEffect } from "react";
import { CONSOLE_URLS, HOMEPAGE_URL } from "#/common/consoles";
import { MASKED_PATHS, mayTrack, UNCOUNTED_PAGES } from "#/common/may-track";
import { OPERON_PROJECT } from "#/common/operon";
import { OnboardingGate } from "#/modules/onboarding";
import TanStackQueryDevtools from "@/integrations/tanstack-query/devtools";

const API_KEY = import.meta.env.VITE_OPERON_KEY;

/**
 * Counts what people do in this console, with our own product. Which elements
 * are counted, and what they are called, is set in Operon. An element takes
 * part by carrying `data-operon-id`. Nothing says who the person is: our
 * privacy page promises that. Page views are on, with ids hidden.
 */
const AnalyticsSdk = () => {
  const { pathname, searchStr } = useLocation();
  const isAllowed = mayTrack(pathname, searchStr);

  useEffect(() => {
    if (!API_KEY || !isAllowed) return;

    let hasLeft = false;
    let stop: (() => void) | undefined;
    // Loaded here, so that pages without it do not download it.
    import("@operon-studio/sdk").then(
      (sdk) => {
        if (hasLeft) return;
        sdk.init({
          uniqueId: "data-operon-id",
          apiKey: API_KEY,
          project: OPERON_PROJECT,
          path: "/operon",
          editorOrigin: CONSOLE_URLS.analytics,
          pageViews: { exclude: UNCOUNTED_PAGES },
          mask: MASKED_PATHS,
        });
        stop = sdk.stop;
      },
      () => {
        // The console works without it.
      },
    );

    return () => {
      hasLeft = true;
      stop?.();
    };
  }, [isAllowed]);

  return null;
};

export const RootDocument = ({ children }: { children: React.ReactNode }) => (
  <html lang="en">
    <head>
      <HeadContent />
    </head>
    <body>
      <AuthProvider>
        <RequireAuth
          homepageUrl={HOMEPAGE_URL}
          fallback={<LoadingScreen label="Opening Compose" />}
          renderError={(retry) => <ErrorState onRetry={retry} />}
        >
          <AnalyticsSdk />
          <TopProgressBar />
          <Toaster />
          <OnboardingGate>{children}</OnboardingGate>
        </RequireAuth>
      </AuthProvider>
      <TanStackDevtools
        config={{ position: "bottom-right", hideUntilHover: true }}
        plugins={[
          { name: "Tanstack Router", render: <TanStackRouterDevtoolsPanel /> },
          TanStackQueryDevtools,
        ]}
      />
      <Scripts />
    </body>
  </html>
);
