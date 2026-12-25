import { createFileRoute } from "@tanstack/react-router";
import { ProjectIdPage } from "#/modules/project/projectId";

export const Route = createFileRoute("/projects/$projectId/")({
  validateSearch: (search): { collection?: string } =>
    typeof search.collection === "string"
      ? { collection: search.collection }
      : {},
  component: ProjectIdPage,
});
