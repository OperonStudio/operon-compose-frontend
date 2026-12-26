import {
  Badge,
  Button,
  ConfirmModal,
  CopyValue,
  createdAt,
  DataTable,
  EmptyState,
  ErrorState,
  errorText,
  Field,
  formatDateTime,
  Input,
  LoadingRows,
  Modal,
  PageBody,
  toast,
} from "@operonstudio/ui";
import {
  useMutation,
  useQueries,
  useQuery,
  useQueryClient,
} from "@tanstack/react-query";
import { type FormEvent, useState } from "react";
import { queryKeys } from "#/common/api/query-keys";
import { useActiveScope } from "#/common/use-active-scope";
import { Page } from "#/components/page";
import { getApiKeysOptions } from "#/modules/api-keys/api";
import { useCan } from "#/modules/workspace/hooks";
import {
  createEnvironmentOptions,
  deleteEnvironmentOptions,
  getEnvironmentsOptions,
  updateEnvironmentOptions,
} from "./api";
import type { Environment } from "./types";

export const EnvironmentsPage = () => {
  const { workspaceId, environmentId } = useActiveScope();
  const can = useCan();
  const queryClient = useQueryClient();
  const environments = useQuery(getEnvironmentsOptions());
  const [editing, setEditing] = useState<Environment | "new" | null>(null);
  const [deleting, setDeleting] = useState<Environment | null>(null);

  const refresh = () =>
    queryClient.invalidateQueries({
      queryKey: queryKeys.environments(workspaceId),
    });
  const onSuccess = () => {
    refresh();
    setEditing(null);
    toast.success("Environment saved");
  };
  const onError = (err: Error) =>
    toast.error(errorText(err, "The environment was not saved. Try again."));

  const create = useMutation({
    ...createEnvironmentOptions,
    onSuccess,
    onError,
  });
  const update = useMutation({
    ...updateEnvironmentOptions,
    onSuccess,
    onError,
  });
  const remove = useMutation({
    ...deleteEnvironmentOptions,
    onSuccess: refresh,
    onError: () => toast.error("The environment was not deleted. Try again."),
  });

  const rows = environments.data ?? [];
  const keys = useQueries({
    queries: rows.map((environment) => getApiKeysOptions(environment.id)),
  });
  const add = can("editor") ? () => setEditing("new") : undefined;

  return (
    <Page
      copy="environments"
      crumbs={[{ label: "Environments" }]}
      handlers={add ? { create_env: add } : {}}
    >
      <PageBody intro="Each environment keeps its own published content, rules and keys.">
        {environments.isError ? (
          <ErrorState
            title="Environments did not load"
            onRetry={() => environments.refetch()}
          />
        ) : environments.isPending ? (
          <LoadingRows />
        ) : rows.length === 0 ? (
          <EmptyState
            title="No environments yet"
            description="Development, staging and production each keep their own content, rules and keys."
          />
        ) : (
          <DataTable
            label="Environments"
            rows={rows}
            rowKey={(environment) => environment.id}
            columns={[
              {
                key: "name",
                header: "Name",
                cell: (environment) => (
                  <span style={{ display: "inline-flex", gap: 8 }}>
                    {environment.name}
                    {environment.id === environmentId && (
                      <Badge color="neutral">Viewing</Badge>
                    )}
                  </span>
                ),
              },
              {
                key: "keys",
                header: "API keys",
                cell: (environment) =>
                  keys[rows.indexOf(environment)]?.data?.reduce(
                    (sum, project) => sum + (project.keys?.length ?? 0),
                    0,
                  ),
              },
              {
                key: "created",
                header: "Created",
                cell: (environment) => formatDateTime(createdAt(environment)),
              },
              {
                key: "id",
                header: "Environment ID",
                cell: (environment) => (
                  <CopyValue
                    value={environment.id}
                    label={`the ID of ${environment.name}`}
                  >
                    {`…${environment.id.slice(-6)}`}
                  </CopyValue>
                ),
              },
              {
                key: "actions",
                header: "",
                align: "right",
                cell: (environment) => (
                  <>
                    {can("editor") && (
                      <Button
                        variant="ghost"
                        size="sm"
                        aria-label={`Edit ${environment.name}`}
                        onClick={() => setEditing(environment)}
                      >
                        Edit
                      </Button>
                    )}
                    {can("owner") && (
                      <Button
                        variant="ghost"
                        size="sm"
                        aria-label={`Delete ${environment.name}`}
                        onClick={() => setDeleting(environment)}
                      >
                        Delete
                      </Button>
                    )}
                  </>
                ),
              },
            ]}
          />
        )}
      </PageBody>

      {editing && (
        <EnvironmentForm
          environment={editing === "new" ? null : editing}
          isSaving={create.isPending || update.isPending}
          onClose={() => setEditing(null)}
          onSave={(req) =>
            editing === "new"
              ? create.mutate(req)
              : update.mutate({ id: editing.id, req })
          }
        />
      )}
      <ConfirmModal
        isOpen={deleting !== null}
        onClose={() => setDeleting(null)}
        onConfirm={() => deleting && remove.mutate(deleting.id)}
        title={`Delete ${deleting?.name}?`}
        message="Its content, trackers and events are deleted in every project, and its API keys stop working. This cannot be undone."
        confirmText="Delete environment"
        confirmPhrase={deleting?.name}
        isDestructive
      />
    </Page>
  );
};

function EnvironmentForm({
  environment,
  isSaving,
  onClose,
  onSave,
}: {
  environment: Environment | null;
  isSaving: boolean;
  onClose: () => void;
  onSave: (req: { name: string }) => void;
}) {
  const [name, setName] = useState(environment?.name ?? "");

  const submit = (event: FormEvent) => {
    event.preventDefault();
    if (name.trim()) onSave({ name: name.trim() });
  };

  return (
    <Modal
      isOpen
      onClose={onClose}
      size="sm"
      title={environment ? "Edit environment" : "Create environment"}
      footer={
        <>
          <Button variant="outline" onClick={onClose}>
            Cancel
          </Button>
          <Button
            type="submit"
            form="environment-form"
            disabled={!name.trim()}
            loading={isSaving}
          >
            Save
          </Button>
        </>
      }
    >
      <form
        id="environment-form"
        onSubmit={submit}
        style={{ display: "grid", gap: 16 }}
      >
        <Field label="Name" htmlFor="environment-name" required>
          <Input
            id="environment-name"
            value={name}
            onChange={(event) => setName(event.target.value)}
            placeholder="Staging"
            autoFocus
          />
        </Field>
      </form>
    </Modal>
  );
}
