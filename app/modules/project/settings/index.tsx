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

/** Which addresses the visual editor and event ingestion accept. */
function AllowedSites({ project }: { project: Project }) {
  const canEdit = useCan()("owner");
  const queryClient = useQueryClient();
  const saved = (project.allowedOrigins ?? []).join("\n");
  const [text, setText] = useState(saved);

  const update = useMutation({
    ...updateProjectOptions,
    onSuccess: ({ allowedOrigins = [] }) => {
      const { workspaceId, environmentId } = activeScope();
      queryClient.invalidateQueries({
        queryKey: queryKeys.projects(workspaceId, environmentId),
      });
      // The server keeps only the part of each address it compares.
      setText(allowedOrigins.join("\n"));
      toast.success("Allowed sites saved");
    },
    onError: (err) =>
      toast.error(errorText(err, "The list was not saved. Try again.")),
  });

  const save = (event: FormEvent) => {
    event.preventDefault();
    update.mutate({
      id: project.id,
      project: { allowedOrigins: text.split("\n") },
    });
  };

  return (
    <Panel title="Allowed sites">
      <form onSubmit={save} {...classes.formStyle}>
        <p {...classes.noteStyle}>
          The visual editor opens these addresses only, and Analytics accepts
          events from these only. Leave the list empty to allow any site. Once
          it has an address, localhost works in Development and nowhere else.
          {!canEdit && " Only an owner of the workspace can change it."}
        </p>
        <Field
          label="Site addresses"
          htmlFor="settings-sites"
          hint="One on each line. List www and other subdomains separately."
        >
          <Textarea
            id="settings-sites"
            rows={3}
            value={text}
            placeholder="https://example.com"
            readOnly={!canEdit}
            spellCheck={false}
            onChange={(event) => setText(event.target.value)}
          />
        </Field>
        <p {...classes.noteStyle}>
          This keeps other websites from using your key by mistake or on
          purpose. It is not full protection: a program outside a browser can
          claim any address. It does not limit who can read published content.
        </p>
        {canEdit && (
          <Button
            type="submit"
            className={classes.saveStyle.className}
            disabled={text.trim() === saved}
            loading={update.isPending}
          >
            Save
          </Button>
        )}
      </form>
    </Panel>
  );
}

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
          <Field
            label="Name"
            htmlFor="settings-name"
            required
            hint="Sites can fetch content by this name. If you change it, change it there too."
          >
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

      <AllowedSites project={project} />

      {can("editor") && (
        <Panel title="Delete this project">
          <div {...classes.dangerStyle}>
            <p {...classes.dangerTextStyle}>
              Its content, rules, trackers and events are deleted, in every
              environment, and its API keys stop working straight away. This
              cannot be undone.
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
