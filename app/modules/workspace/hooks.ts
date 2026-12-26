import { useAuth } from "@operonstudio/auth";
import { errorText, type ScopeLevel, toast } from "@operonstudio/ui";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useRouter } from "@tanstack/react-router";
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
import { getWorkspaceMembersOptions } from "#/modules/settings/team/api";
import { createWorkspaceOptions, getWorkspacesOptions } from "./api";

const RANK = { viewer: 1, editor: 2, owner: 3 } as const;
export type Role = keyof typeof RANK;

/**
 * Whether the signed-in person may do something in this workspace.
 *
 * The backend decides. This only keeps a console from offering a button that
 * would be refused, so when the roster cannot be read it hides nothing.
 */
export function useCan() {
  useActiveScope();
  const { user } = useAuth();
  const { data: members, isError } = useQuery(getWorkspaceMembersOptions());
  const role = members?.find((member) => member.userId === user?.id)?.role as
    | Role
    | undefined;
  return (needed: Role) =>
    isError || (role !== undefined && RANK[role] >= RANK[needed]);
}

/**
 * Routes that address a single project. The id does not exist in another
 * workspace, so a switch has to leave them behind.
 */
const SCOPED_ROUTE_PREFIXES = ["/projects/", "/rule-engine/"];

/** The two switchers of the shell, workspace and environment. */
export function useScopeLevels() {
  const { workspaceId, environmentId } = useActiveScope();
  const queryClient = useQueryClient();
  const router = useRouter();
  const can = useCan();
  const { data: workspaces = [], isPending } = useQuery(getWorkspacesOptions());
  const { data: environments = [] } = useQuery(getEnvironmentsOptions());

  const switchWorkspace = (id: string) => {
    setActiveWorkspace(id);
    const { pathname } = router.state.location;
    const prefix = SCOPED_ROUTE_PREFIXES.find((p) => pathname.startsWith(p));
    if (prefix) router.navigate({ to: prefix.slice(0, -1) });
  };

  const createWorkspace = useMutation({
    ...createWorkspaceOptions,
    onSuccess: async (workspace) => {
      await queryClient.invalidateQueries({ queryKey: queryKeys.workspaces() });
      switchWorkspace(workspace.id);
      toast.success(`Workspace "${workspace.name}" created`);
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
      toast.success(`Environment "${environment.name}" created`);
    },
    onError: (err) =>
      toast.error(
        errorText(err, "The environment was not created. Try again."),
      ),
  });

  const workspace: ScopeLevel = {
    label: "Workspace",
    value: workspaceId,
    options: workspaces,
    onChange: switchWorkspace,
    onCreate: (name) => createWorkspace.mutate(name),
    isCreating: createWorkspace.isPending,
  };
  const environment: ScopeLevel = {
    label: "Environment",
    value: environmentId,
    options: environments,
    onChange: setActiveEnvironment,
    onCreate: can("editor")
      ? (name) => createEnvironment.mutate({ name })
      : undefined,
    isCreating: createEnvironment.isPending,
  };

  return { workspace, environment, isLoading: isPending };
}

/** Every environment of this workspace, and the one being looked at. */
export function useActiveEnvironment() {
  const { environmentId } = useActiveScope();
  const { data: environments = [] } = useQuery(getEnvironmentsOptions());
  return {
    environments,
    activeEnvironment: environments.find((e) => e.id === environmentId) ?? null,
  };
}
