import { createFileRoute } from "@tanstack/react-router";
import { ProjectSettingsPage } from "#/modules/project/settings";

export const Route = createFileRoute("/projects/$projectId/settings")({
  component: ProjectSettingsPage,
});
