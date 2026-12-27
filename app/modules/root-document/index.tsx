import { AuthProvider, RequireAuth, useAuth } from "@operonstudio/auth";
import {
  ErrorState,
  LoadingScreen,
  Toaster,
  TopProgressBar,
} from "@operonstudio/ui";
import { TanStackDevtools } from "@tanstack/react-devtools";
import { HeadContent, Scripts } from "@tanstack/react-router";
import { TanStackRouterDevtoolsPanel } from "@tanstack/react-router-devtools";
import { useEffect } from "react";
import { CONSOLE_URLS, HOMEPAGE_URL } from "#/common/consoles";
import { OPERON_PROJECT } from "#/common/operon";
import { OnboardingGate } from "#/modules/onboarding";
import TanStackQueryDevtools from "@/integrations/tanstack-query/devtools";

const API_KEY = import.meta.env.VITE_OPERON_KEY;

type Sdk = typeof import("@operon-studio/sdk");

/** The SDK reads `window` as it loads, so it cannot be a normal import. */
let loading: Promise<Sdk> | null = null;

function loadOperon(): Promise<Sdk> {
  loading ??= import("@operon-studio/sdk").then((sdk) => {
    sdk.init({
      uniqueId: "data-operon-id",
      apiKey: API_KEY,
      project: OPERON_PROJECT,
      path: "/operon",
      editorOrigin: CONSOLE_URLS.analytics,
    });
    return sdk;
  });
  return loading;
}

/**
 * Counts what people do in this console, with our own product. Which elements
 * are counted, and what they are called, is set in Operon. An element takes
 * part by carrying `data-operon-id`.
 */
const AnalyticsSdk = () => {
  const { user } = useAuth();
  const userId = user?.id;

  useEffect(() => {
    if (!API_KEY) return;
    loadOperon().then(
      (sdk) => {
        // The id only. A name or an email says who somebody is.
        if (userId) sdk.setContext({ userId });
      },
      () => {
        // The console works without it.
      },
    );
  }, [userId]);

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
