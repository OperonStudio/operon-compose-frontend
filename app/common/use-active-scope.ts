import { subscribeToScope } from "@operonstudio/ui";
import { useSyncExternalStore } from "react";
import {
  type ActiveScope,
  getActiveScope,
  getServerScope,
} from "./active-scope";

/**
 * The active workspace and environment, as reactive state.
 *
 * Any screen whose queries are keyed by the scope has to use this rather than
 * calling `getActiveScope()` during render, which would not hear the scope
 * arrive.
 */
export function useActiveScope(): ActiveScope {
  return useSyncExternalStore(subscribeToScope, getActiveScope, getServerScope);
}
