import { readScope, writeScope } from "@operonstudio/ui";

/**
 * The active workspace and environment, shared by every Operon console.
 *
 * These two ids decide which URL every Compose request goes to and which cache
 * entry it lands in, so they are read and written only here.
 */
export interface ActiveScope {
  workspaceId: string;
  environmentId: string;
  hasWorkspace: boolean;
  hasEnvironment: boolean;
}

const EMPTY_SCOPE: ActiveScope = {
  workspaceId: "",
  environmentId: "",
  hasWorkspace: false,
  hasEnvironment: false,
};

// useSyncExternalStore compares by reference, so an unchanged scope has to give
// back the same object or every render would look like a change.
let snapshot: ActiveScope = EMPTY_SCOPE;

export function getActiveScope(): ActiveScope {
  const workspaceId = readScope("workspace");
  const environmentId = readScope("environment");
  if (
    workspaceId !== snapshot.workspaceId ||
    environmentId !== snapshot.environmentId
  ) {
    snapshot = {
      workspaceId,
      environmentId,
      hasWorkspace: Boolean(workspaceId),
      hasEnvironment: Boolean(workspaceId && environmentId),
    };
  }
  return snapshot;
}

/** The server cannot see the choice, so it renders with nothing selected. */
export const getServerScope = (): ActiveScope => EMPTY_SCOPE;

/**
 * Switches workspace and drops the environment, which belonged to the one
 * being left. The onboarding gate then picks a valid one.
 */
export function setActiveWorkspace(workspaceId: string) {
  if (readScope("workspace") === workspaceId) return;
  writeScope("environment", "");
  writeScope("project", "");
  writeScope("workspace", workspaceId);
}

export const setActiveEnvironment = (environmentId: string) =>
  writeScope("environment", environmentId);
