import {
  Button,
  Card,
  CopyValue,
  DataTable,
  EmptyState,
  ErrorState,
  LoadingRows,
  PageBody,
  SegmentedControl,
  toast,
} from "@operonstudio/ui";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { Link } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { getPageContentOptions } from "#/common/api/content-api";
import { queryKeys } from "#/common/api/query-keys";
import { resolveIcon } from "#/common/icon-map";
import { useActiveScope } from "#/common/use-active-scope";
import { Page } from "#/components/page";
import { useCan } from "#/modules/workspace/hooks";
import { createProjectOptions, getProjectsOptions } from "./api";
import type { Project } from "./interface";
import { ProjectForm } from "./project-form";
import * as classes from "./style";

const LAYOUT_KEY = "operon.projects.layout";
const LAYOUTS = [
  { value: "row", label: "List" },
  { value: "grid", label: "Cards" },
] as const;
type Layout = (typeof LAYOUTS)[number]["value"];

const OpenLink = ({ project }: { project: Project }) => (
  <Link
    to="/projects/$projectId"
    params={{ projectId: project.id ?? "" }}
    data-operon-id="project-card-open"
    {...classes.linkStyle}
  >
    {project.name}
  </Link>
);

const SettingsLink = ({ project }: { project: Project }) => (
  <Link
    to="/projects/$projectId/settings"
    params={{ projectId: project.id ?? "" }}
    aria-label={`Settings of ${project.name}`}
    {...classes.quietLinkStyle}
  >
    Settings
  </Link>
);

export const ProjectPage = () => {
  const { workspaceId, environmentId } = useActiveScope();
  const can = useCan();
  const queryClient = useQueryClient();
  const { data: copy } = useQuery(getPageContentOptions("projects"));
  const projects = useQuery(getProjectsOptions());
  const [isCreating, setIsCreating] = useState(false);

  // Read after mount: the server has no localStorage, and seeding state from
  // it would make the first paint disagree with the markup being hydrated.
  const [layout, setLayout] = useState<Layout>("row");
  useEffect(() => {
    if (localStorage.getItem(LAYOUT_KEY) === "grid") setLayout("grid");
  }, []);

  const createProject = useMutation({
    ...createProjectOptions,
    onSuccess: (project) => {
      queryClient.invalidateQueries({
        queryKey: queryKeys.projects(workspaceId, environmentId),
      });
      setIsCreating(false);
      toast.success(`Project "${project.name}" created`);
    },
    onError: () => toast.error("The project was not created. Try again."),
  });

  const empty = copy?.content.emptyState;
  const EmptyIcon = resolveIcon(empty?.icon);
  const rows = projects.data ?? [];
  const create = can("editor") ? () => setIsCreating(true) : undefined;

  return (
    <Page
      copy="projects"
      crumbs={[{ label: "Content" }]}
      handlers={create && rows.length > 0 ? { create_project: create } : {}}
    >
      <PageBody
        intro={copy?.page.subtitle}
        tools={
          rows.length > 0 && (
            <SegmentedControl
              label="Project layout"
              options={[...LAYOUTS]}
              value={layout}
              onChange={(next) => {
                setLayout(next);
                localStorage.setItem(LAYOUT_KEY, next);
              }}
            />
          )
        }
      >
        {projects.isError ? (
          <ErrorState
            title="Projects did not load"
            onRetry={() => projects.refetch()}
          />
        ) : projects.isPending ? (
          <LoadingRows />
        ) : rows.length === 0 ? (
          <EmptyState
            icon={<EmptyIcon size={24} />}
            title={empty?.title ?? "No projects yet"}
            description={
              empty?.description ??
              "A project holds the content one site or app fetches, and the key that serves it."
            }
            action={
              create && (
                <Button onClick={create}>
                  {empty?.actionLabel ?? "Create project"}
                </Button>
              )
            }
          />
        ) : layout === "row" ? (
          <DataTable
            label="Projects"
            rows={rows}
            rowKey={(project) => project.id ?? project.name}
            columns={[
              {
                key: "name",
                header: "Name",
                cell: (project) => (
                  <div {...classes.nameStyle}>
                    <OpenLink project={project} />
                    {project.description && (
                      <span {...classes.descriptionStyle}>
                        {project.description}
                      </span>
                    )}
                  </div>
                ),
              },
              {
                key: "id",
                header: "Project ID",
                width: "130px",
                cell: (project) => (
                  <CopyValue
                    value={project.id ?? ""}
                    label={`the ID of ${project.name}`}
                  >
                    {`…${(project.id ?? "").slice(-6)}`}
                  </CopyValue>
                ),
              },
              {
                key: "settings",
                header: <span {...classes.hiddenStyle}>Settings</span>,
                align: "right",
                width: "90px",
                cell: (project) => <SettingsLink project={project} />,
              },
            ]}
          />
        ) : (
          <div {...classes.gridStyle}>
            {rows.map((project) => (
              <Card key={project.id} padding="md">
                <div {...classes.tileStyle}>
                  <OpenLink project={project} />
                  <span {...classes.descriptionStyle}>
                    {project.description || "No description yet"}
                  </span>
                  <div {...classes.tileFootStyle}>
                    <CopyValue
                      value={project.id ?? ""}
                      label={`the ID of ${project.name}`}
                    >
                      {`…${(project.id ?? "").slice(-6)}`}
                    </CopyValue>
                    <SettingsLink project={project} />
                  </div>
                </div>
              </Card>
            ))}
          </div>
        )}
      </PageBody>

      <ProjectForm
        isOpen={isCreating}
        onClose={() => setIsCreating(false)}
        isSaving={createProject.isPending}
        copy={copy?.modals?.createProject}
        onSubmit={(project) => createProject.mutate(project)}
      />
    </Page>
  );
};
