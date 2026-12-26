import { useQuickLinks as useSharedQuickLinks } from "@operonstudio/ui";
import { operonApiClient } from "#/libs/apiClient";
import { useActiveScope } from "./use-active-scope";

/** What this person pinned to the sidebar in the open workspace. */
export const useQuickLinks = () =>
  useSharedQuickLinks(
    operonApiClient,
    "/platform/api",
    useActiveScope().workspaceId,
  );
