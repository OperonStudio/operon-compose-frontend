import { createFileRoute } from "@tanstack/react-router";
import { RulesPanel } from "#/modules/rule-engine/collection";

export const Route = createFileRoute("/rule-engine/$projectId/$collectionId")({
  component: () => {
    const { projectId, collectionId } = Route.useParams();
    return <RulesPanel projectId={projectId} collectionId={collectionId} />;
  },
});
