import {
  Button,
  Card,
  CopyValue,
  createdAt,
  DataTable,
  EmptyState,
  ErrorState,
  errorText,
  formatDateTime,
  LoadingRows,
  PageBody,
  PinButton,
  SegmentedControl,
  toast,
} from "@operonstudio/ui";
import {
  useMutation,
  useQueries,
  useQuery,
  useQueryClient,
} from "@tanstack/react-query";
import { Link } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { getPageContentOptions } from "#/common/api/content-api";
import { queryKeys } from "#/common/api/query-keys";
import { resolveIcon } from "#/common/icon-map";
import { useQuickLinks } from "#/common/quick-links";
import { useActiveScope } from "#/common/use-active-scope";
import { Page } from "#/components/page";
import { useCan } from "#/modules/workspace/hooks";
import { createProjectOptions, getProjectsOptions } from "./api";
import type { Project } from "./interface";
import { ProjectForm } from "./project-form";
import { getCollectionsOptions } from "./projectId/api";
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
    params={{ projectId: project.id }}
    data-operon-id="project-card-open"
    {...classes.linkStyle}
  >
    {project.name}
  </Link>
);

const PinProject = ({ project }: { project: Project }) => (
  <PinButton
    pins={useQuickLinks()}
    target={{
      product: "compose",
      path: `/projects/${project.id}`,
      projectId: project.id,
    }}
    name={project.name}
  />
);

const SettingsLink = ({ project }: { project: Project }) => (
  <Link
    to="/projects/$projectId/settings"
    params={{ projectId: project.id }}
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
    onError: (err) =>
      toast.error(errorText(err, "The project was not created. Try again.")),
  });

  const empty = copy?.content.emptyState;
  const EmptyIcon = resolveIcon(empty?.icon);
  const rows = projects.data ?? [];
  // Two projects can share a name, so what is in each is part of telling them
  // apart. The lists are the ones the project screens use, so this warms them.
  const collections = useQueries({
    queries: rows.map((project) => getCollectionsOptions(project.id)),
  });
  const create = can("editor") ? () => setIsCreating(true) : undefined;

  return (
    <Page
      copy="projects"
      crumbs={[{ label: "Content" }]}
      handlers={create && rows.length > 0 ? { create_project: create } : {}}
    >
      <PageBody
        intro="A project holds the content one site or app shows its visitors."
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
            rowKey={(project) => project.id}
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
                key: "collections",
                header: "Collections",
                width: "110px",
                cell: (project) =>
                  collections[rows.indexOf(project)]?.data?.length,
              },
              {
                key: "created",
                header: "Created",
                width: "190px",
                cell: (project) => formatDateTime(createdAt(project)),
              },
              {
                key: "id",
                header: "Project ID",
                width: "130px",
                cell: (project) => (
                  <CopyValue
                    value={project.id}
                    label={`the ID of ${project.name}`}
                  >
                    {`…${project.id.slice(-6)}`}
                  </CopyValue>
                ),
              },
              {
                key: "settings",
                header: <span {...classes.hiddenStyle}>Settings</span>,
                align: "right",
                width: "130px",
                cell: (project) => (
                  <span {...classes.rowEndStyle}>
                    <PinProject project={project} />
                    <SettingsLink project={project} />
                  </span>
                ),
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
                    <span {...classes.descriptionStyle}>
                      Created {formatDateTime(createdAt(project))}
                    </span>
                    <span {...classes.rowEndStyle}>
                      <PinProject project={project} />
                      <SettingsLink project={project} />
                    </span>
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
