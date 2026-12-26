import { EmptyState } from "@operonstudio/ui";
import { createFileRoute } from "@tanstack/react-router";

export const Route = createFileRoute("/rule-engine/")({
  component: () => (
    <EmptyState
      title="Choose a project"
      description="A project's own rules apply to all of its collections. Open a collection for the rules that pick its variants."
    />
  ),
});
