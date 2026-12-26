import {
  Button,
  ConfirmModal,
  CopyValue,
  ErrorState,
  errorText,
  Field,
  Input,
  LoadingRows,
  PageBody,
  Panel,
  Textarea,
  toast,
} from "@operonstudio/ui";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { useNavigate, useParams } from "@tanstack/react-router";
import { type FormEvent, useState } from "react";
import { activeScope, queryKeys } from "#/common/api/query-keys";
import { Page } from "#/components/page";
import { useCan } from "#/modules/workspace/hooks";
import { deleteProjectOptions, updateProjectOptions } from "../api";
import { useProject } from "../hooks";
import type { Project } from "../interface";
import * as classes from "./style";

export const ProjectSettingsPage = () => {
  const { projectId } = useParams({ from: "/projects/$projectId/settings" });
  const { project, name, group } = useProject(projectId);

  return (
    <Page
      copy="projects"
      crumbs={[
        { label: "Content", to: "/projects" },
        { label: name, to: `/projects/${projectId}` },
        { label: "Settings" },
      ]}
      group={group()}
    >
      <PageBody>
        {project.isError ? (
          <ErrorState
            title="This project did not load"
            description="It may have been deleted, or it belongs to another workspace."
            onRetry={() => project.refetch()}
          />
        ) : project.isPending ? (
          <LoadingRows rows={2} height={120} />
        ) : (
          <SettingsForm key={project.data.id} project={project.data} />
        )}
      </PageBody>
    </Page>
  );
};

function SettingsForm({ project }: { project: Project }) {
  const id = project.id;
  const can = useCan();
  const queryClient = useQueryClient();
  const navigate = useNavigate();
  const [name, setName] = useState(project.name);
  const [description, setDescription] = useState(project.description ?? "");
  const [isDeleting, setIsDeleting] = useState(false);

  const refresh = () => {
    const { workspaceId, environmentId } = activeScope();
    return queryClient.invalidateQueries({
      queryKey: queryKeys.projects(workspaceId, environmentId),
    });
  };

  const update = useMutation({
    ...updateProjectOptions,
    onSuccess: () => {
      refresh();
      toast.success("Project saved");
    },
    onError: (err) =>
      toast.error(errorText(err, "The project was not saved. Try again.")),
  });

  const remove = useMutation({
    ...deleteProjectOptions,
    onSuccess: async () => {
      toast.success(`Project "${project.name}" deleted`);
      await navigate({ to: "/projects" });
      refresh();
    },
    onError: () => toast.error("The project was not deleted. Try again."),
  });

  const save = (event: FormEvent) => {
    event.preventDefault();
    update.mutate({ id, project: { name: name.trim(), description } });
  };

  const isUnchanged =
    name.trim() === project.name && description === (project.description ?? "");

  return (
    <div {...classes.columnsStyle}>
      <Panel title="Details">
        <form onSubmit={save} {...classes.formStyle}>
          <Field label="Name" htmlFor="settings-name" required>
            <Input
              id="settings-name"
              value={name}
              readOnly={!can("editor")}
              onChange={(event) => setName(event.target.value)}
            />
          </Field>
          <Field label="Description" htmlFor="settings-description">
            <Textarea
              id="settings-description"
              rows={3}
              value={description}
              readOnly={!can("editor")}
              onChange={(event) => setDescription(event.target.value)}
            />
          </Field>
          <Field label="Project ID" id="settings-id">
            <CopyValue value={id} label="project ID" />
          </Field>
          {can("editor") && (
            <Button
              type="submit"
              className={classes.saveStyle.className}
              disabled={!name.trim() || isUnchanged}
              loading={update.isPending}
            >
              Save
            </Button>
          )}
        </form>
      </Panel>

      {can("editor") && (
        <Panel title="Delete this project">
          <div {...classes.dangerStyle}>
            <p {...classes.dangerTextStyle}>
              Its collections, rules and API keys stop working for every visitor
              straight away. This cannot be undone.
            </p>
            <Button
              variant="outline"
              loading={remove.isPending}
              onClick={() => setIsDeleting(true)}
            >
              Delete project
            </Button>
          </div>
        </Panel>
      )}

      <ConfirmModal
        isOpen={isDeleting}
        onClose={() => setIsDeleting(false)}
        onConfirm={() => remove.mutate(id)}
        title={`Delete ${project.name}?`}
        message="Every site fetching content from this project stops receiving it."
        confirmText="Delete project"
        confirmPhrase={project.name}
        isDestructive
      />
    </div>
  );
}
