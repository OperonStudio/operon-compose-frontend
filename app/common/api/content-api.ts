import { queryOptions } from "@tanstack/react-query";
import {
  ApiKeysPage,
  ContextModulePage,
  DashboardPage,
  EnvironmentsPage,
  FlowPage,
  ProjectDetailsPage,
  ProjectsPage,
  RuleEnginePage,
  SettingsStaticPage,
} from "#/common/static-data";
import { operonApiClient } from "#/libs/apiClient";
import { ComposeEndpoints } from "./endpoints";
import type { PageContent } from "./interfaces";

const CONTENT_STALE_TIME = 5 * 60 * 1000;

// Static-data fallbacks keyed by CMS collection id, so the shell always renders
// (page titles and buttons) even if the compose backend is unreachable.
//
// The delivery API returns the payload directly. It used to be wrapped in a
// `{"MetaData": ...}` envelope, which leaked an internal name into the public
// contract and made every consumer destructure past it for nothing.
const STATIC_PAGE_FALLBACKS: Record<string, PageContent> = {
  dashboard: DashboardPage as PageContent,
  projects: ProjectsPage,
  "project-details": ProjectDetailsPage,
  environments: EnvironmentsPage,
  "api-keys": ApiKeysPage,
  context: ContextModulePage,
  "rule-engine": RuleEnginePage,
  flow: FlowPage,
  settings: SettingsStaticPage,
};

const genericPageFallback: PageContent = {
  page: { title: "", subtitle: "" },
  content: {},
};

export const getPageContentOptions = (collectionId: string) =>
  queryOptions({
    queryKey: ["content", collectionId],
    queryFn: async () => {
      const fallback =
        STATIC_PAGE_FALLBACKS[collectionId] ?? genericPageFallback;
      try {
        const meta = await operonApiClient.get<PageContent>(
          ComposeEndpoints.CONTENT(collectionId),
        );
        if (meta?.page?.title) return meta;
        return fallback;
      } catch {
        return fallback;
      }
    },
    placeholderData: STATIC_PAGE_FALLBACKS[collectionId],
    staleTime: CONTENT_STALE_TIME,
    enabled: Boolean(collectionId),
  });
