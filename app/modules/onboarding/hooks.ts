import { toast } from "@operonstudio/ui";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useEffect } from "react";
import {
  setActiveEnvironment,
  setActiveWorkspace,
} from "#/common/active-scope";
import { queryKeys } from "#/common/api/query-keys";
import { useActiveScope } from "#/common/use-active-scope";
import {
  createEnvironmentOptions,
  getEnvironmentsOptions,
} from "#/modules/environments/api";
import {
  createWorkspaceOptions,
  getWorkspacesOptions,
} from "#/modules/workspace/api";

type OnboardingStep =
  | "loading"
  | "error"
  | "workspace"
  | "environment"
  | "ready";

/**
 * Decides whether the signed-in user can be shown the product yet.
 *
 * Compose needs a workspace and, inside it, an environment before any other
 * screen has a URL to call. This also repairs the stored ids when they point at
 * something the user can no longer see: a workspace they were removed from, or
 * an environment that was deleted.
 */
export function useOnboarding() {
  const queryClient = useQueryClient();
  const { workspaceId, environmentId } = useActiveScope();
  const workspaces = useQuery(getWorkspacesOptions());
  const isMember = workspaces.data?.some((w) => w.id === workspaceId);
  const environments = useQuery({
    ...getEnvironmentsOptions(),
    enabled: Boolean(isMember),
  });
  const isKnown = environments.data?.some((e) => e.id === environmentId);

  const firstWorkspace = workspaces.data?.[0]?.id;
  useEffect(() => {
    if (firstWorkspace && !isMember) setActiveWorkspace(firstWorkspace);
  }, [firstWorkspace, isMember]);

  const firstEnvironment = environments.data?.[0]?.id;
  useEffect(() => {
    if (firstEnvironment && !isKnown) setActiveEnvironment(firstEnvironment);
  }, [firstEnvironment, isKnown]);

  const createWorkspace = useMutation({
    ...createWorkspaceOptions,
    onSuccess: async (workspace) => {
      await queryClient.invalidateQueries({ queryKey: queryKeys.workspaces() });
      setActiveWorkspace(workspace.id);
    },
    onError: () => toast.error("The workspace was not created. Try again."),
  });

  const createEnvironment = useMutation({
    ...createEnvironmentOptions,
    onSuccess: async (environment) => {
      await queryClient.invalidateQueries({
        queryKey: queryKeys.environments(workspaceId),
      });
      setActiveEnvironment(environment.id);
    },
    onError: () => toast.error("The environment was not created. Try again."),
  });

  let step: OnboardingStep = "loading";
  if (workspaces.isError || environments.isError) step = "error";
  else if (workspaces.data?.length === 0) step = "workspace";
  else if (isMember && environments.data?.length === 0) step = "environment";
  else if (isMember && isKnown) step = "ready";

  return {
    step,
    retry: () => {
      workspaces.refetch();
      if (isMember) environments.refetch();
    },
    createWorkspace,
    createEnvironment,
  };
}
