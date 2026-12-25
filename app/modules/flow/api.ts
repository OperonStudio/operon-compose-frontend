import { queryOptions } from "@tanstack/react-query";
import { getActiveScope } from "#/common/active-scope";
import { Endpoints } from "#/common/api/endpoints";
import { queryKeys } from "#/common/api/query-keys";
import { operonApiClient } from "#/libs/apiClient";

/** One condition, and how it fared against the supplied attributes. */
export interface ConditionTrace {
  attribute: string;
  operator: string;
  expected: unknown;
  actual?: string;
  present: boolean;
  matched: boolean;
  /** The declared type the comparison used. Undeclared attributes read as strings. */
  type: string;
}

export interface DecisionTrace {
  id: string;
  label: string;
  priority: number;
  enabled: boolean;
  outcome: string;
  variant?: string;
  matched: boolean;
  /** Only the first matching decision is applied. */
  applied: boolean;
  /** Set when the decision was not evaluated at all, such as "disabled". */
  skipped?: string;
  conditions: ConditionTrace[];
}

export interface Attribute {
  id: string;
  name: string;
  type: string;
}

export interface Simulation {
  version: number;
  outcome: string;
  variant: string;
  fellBack: boolean;
  data: Record<string, unknown>;
  decisions: DecisionTrace[];
  availableAttributes: Attribute[];
}

/**
 * Asks the server what a visitor with these attributes would receive.
 *
 * Deliberately a round trip rather than evaluating in the browser: the server
 * answers with the code that serves real visitors, so this cannot drift from it.
 */
export const getSimulationOptions = (
  projectId: string,
  collectionId: string,
  /** Part of the key, so publishing asks again. */
  version: number,
  attributes: Record<string, string>,
) => {
  const { workspaceId, environmentId, hasEnvironment } = getActiveScope();
  return queryOptions({
    queryKey: [
      ...queryKeys.collection(
        workspaceId,
        environmentId,
        projectId,
        collectionId,
      ),
      "simulate",
      version,
      attributes,
    ],
    queryFn: async () =>
      await operonApiClient.post<Simulation>(
        Endpoints.composeEndpoints.COLLECTION_SIMULATE(
          workspaceId,
          environmentId,
          projectId,
          collectionId,
        ),
        { attributes },
      ),
    enabled:
      hasEnvironment && Boolean(projectId && collectionId) && version > 0,
  });
};
