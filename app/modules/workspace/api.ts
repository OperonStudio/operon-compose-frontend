import { mutationOptions, queryOptions } from "@tanstack/react-query";
import { Endpoints } from "#/common/api/endpoints";
import { queryKeys } from "#/common/api/query-keys";
import { operonApiClient } from "#/libs/apiClient";

export interface Workspace {
  id: string;
  name: string;
  createdAt: string;
  updatedAt: string;
}

/**
 * A function, not a module-scope constant: a constant would read the key
 * builder while modules are still being evaluated, and the bundler does not
 * promise that chunk runs first.
 */
export const getWorkspacesOptions = () =>
  queryOptions({
    queryKey: queryKeys.workspaces(),
    queryFn: async () =>
      await operonApiClient.get<Workspace[]>(
        Endpoints.composeEndpoints.WORKSPACES(),
      ),
  });

export const createWorkspaceOptions = mutationOptions({
  mutationFn: async (name: string) =>
    await operonApiClient.post<Workspace>(
      Endpoints.composeEndpoints.WORKSPACES(),
      { name },
    ),
});
