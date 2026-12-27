import { AuthProvider, RequireAuth, useAuth } from "@operonstudio/auth";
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
import { mayTrack } from "#/common/may-track";
import { OPERON_PROJECT } from "#/common/operon";
import { OnboardingGate } from "#/modules/onboarding";
import TanStackQueryDevtools from "@/integrations/tanstack-query/devtools";

const API_KEY = import.meta.env.VITE_OPERON_KEY;

/**
 * Counts what people do in this console, with our own product. Which elements
 * are counted, and what they are called, is set in Operon. An element takes
 * part by carrying `data-operon-id`. Page views stay off: `pageViews` is not set.
 */
const AnalyticsSdk = () => {
  const { user } = useAuth();
  const userId = user?.id;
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
        });
        // The id only. A name or an email says who somebody is.
        if (userId) sdk.setContext({ userId });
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
  }, [isAllowed, userId]);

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
