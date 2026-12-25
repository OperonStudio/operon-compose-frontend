import {
  Button,
  ConfirmModal,
  DataTable,
  EmptyState,
  ErrorState,
  errorText,
  Field,
  Input,
  LoadingRows,
  Modal,
  PageBody,
  Select,
  toast,
} from "@operonstudio/ui";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { type FormEvent, useState } from "react";
import { getPageContentOptions } from "#/common/api/content-api";
import type { ModalConfig } from "#/common/api/interfaces";
import { queryKeys } from "#/common/api/query-keys";
import { resolveIcon } from "#/common/icon-map";
import { useActiveScope } from "#/common/use-active-scope";
import { Page } from "#/components/page";
import { useCan } from "#/modules/workspace/hooks";
import {
  type ContextVariable,
  createContextOptions,
  deleteContextOptions,
  getContextsOptions,
  updateContextOptions,
} from "./api";

interface TypeOption {
  value: string;
  label: string;
}

const TYPES: TypeOption[] = [
  { value: "string", label: "Text" },
  { value: "number", label: "Number" },
  { value: "boolean", label: "Yes or no" },
  { value: "date", label: "Date" },
];

export const ContextPage = () => {
  const { workspaceId } = useActiveScope();
  const can = useCan();
  const queryClient = useQueryClient();
  const variables = useQuery(getContextsOptions());
  const { data: copy } = useQuery(getPageContentOptions("context"));
  const types =
    (copy?.content.typeOptions as TypeOption[] | undefined) ?? TYPES;
  const empty = copy?.content.emptyState;
  const EmptyIcon = resolveIcon(empty?.icon);

  const [editing, setEditing] = useState<ContextVariable | "new" | null>(null);
  const [deleting, setDeleting] = useState<ContextVariable | null>(null);

  const refresh = () =>
    queryClient.invalidateQueries({
      queryKey: queryKeys.contexts(workspaceId),
    });
  const onSuccess = () => {
    refresh();
    setEditing(null);
  };
  const onError = (err: Error) =>
    toast.error(errorText(err, "The variable was not saved. Try again."));

  const create = useMutation({ ...createContextOptions, onSuccess, onError });
  const update = useMutation({ ...updateContextOptions, onSuccess, onError });
  const remove = useMutation({
    ...deleteContextOptions,
    onSuccess: refresh,
    onError: () => toast.error("The variable was not deleted. Try again."),
  });

  const rows = variables.data ?? [];
  const add = can("editor") ? () => setEditing("new") : undefined;

  return (
    <Page
      copy="context"
      crumbs={[{ label: "Context" }]}
      handlers={add && rows.length > 0 ? { create_context: add } : {}}
    >
      <PageBody intro="What your site can say about a visitor, such as their country or plan, so rules can match on it.">
        {variables.isError ? (
          <ErrorState
            title="The variables did not load"
            onRetry={() => variables.refetch()}
          />
        ) : variables.isPending ? (
          <LoadingRows />
        ) : rows.length === 0 ? (
          <EmptyState
            icon={<EmptyIcon size={24} />}
            title={empty?.title ?? "No context variables yet"}
            description={
              empty?.description ??
              "A context variable is something your site knows about a visitor, such as their country. Rules match on it."
            }
            action={
              add && (
                <Button onClick={add}>
                  {empty?.actionLabel ?? "Add variable"}
                </Button>
              )
            }
          />
        ) : (
          <DataTable
            label="Context variables"
            rows={rows}
            rowKey={(variable) => variable.id}
            columns={[
              {
                key: "name",
                header: "Name",
                cell: (variable) => (
                  <code style={{ fontSize: "inherit" }}>{variable.name}</code>
                ),
              },
              {
                key: "type",
                header: "Type",
                cell: (variable) =>
                  types.find((type) => type.value === variable.type)?.label ??
                  variable.type,
              },
              ...(can("editor")
                ? [
                    {
                      key: "actions",
                      header: "",
                      align: "right" as const,
                      cell: (variable: ContextVariable) => (
                        <>
                          <Button
                            variant="ghost"
                            size="sm"
                            aria-label={`Edit ${variable.name}`}
                            onClick={() => setEditing(variable)}
                          >
                            Edit
                          </Button>
                          <Button
                            variant="ghost"
                            size="sm"
                            aria-label={`Delete ${variable.name}`}
                            onClick={() => setDeleting(variable)}
                          >
                            Delete
                          </Button>
                        </>
                      ),
                    },
                  ]
                : []),
            ]}
          />
        )}
      </PageBody>

      {editing && (
        <VariableForm
          variable={editing === "new" ? null : editing}
          copy={editing === "new" ? copy?.modals?.create : copy?.modals?.edit}
          types={types}
          isSaving={create.isPending || update.isPending}
          onClose={() => setEditing(null)}
          onSave={(data) =>
            editing === "new"
              ? create.mutate(data)
              : update.mutate({ id: editing.id, ...data })
          }
        />
      )}
      <ConfirmModal
        isOpen={deleting !== null}
        onClose={() => setDeleting(null)}
        onConfirm={() => deleting && remove.mutate(deleting.id)}
        title={copy?.modals?.delete?.title ?? `Delete ${deleting?.name}?`}
        message={
          copy?.modals?.delete?.message ??
          "Rules that use it stop matching. This cannot be undone."
        }
        confirmText={copy?.modals?.delete?.confirmLabel ?? "Delete variable"}
        isDestructive
      />
    </Page>
  );
};

function VariableForm({
  variable,
  copy,
  types,
  isSaving,
  onClose,
  onSave,
}: {
  variable: ContextVariable | null;
  copy?: ModalConfig;
  types: TypeOption[];
  isSaving: boolean;
  onClose: () => void;
  onSave: (data: { name: string; type: string }) => void;
}) {
  const [name, setName] = useState(variable?.name ?? "");
  const [type, setType] = useState(variable?.type ?? "string");

  const submit = (event: FormEvent) => {
    event.preventDefault();
    if (name.trim()) onSave({ name: name.trim(), type });
  };

  return (
    <Modal
      isOpen
      onClose={onClose}
      size="sm"
      title={copy?.title ?? (variable ? "Edit variable" : "Add variable")}
      footer={
        <>
          <Button variant="outline" onClick={onClose}>
            {copy?.cancelLabel ?? "Cancel"}
          </Button>
          <Button
            type="submit"
            form="variable-form"
            disabled={!name.trim()}
            loading={isSaving}
          >
            {copy?.submitLabel ?? "Save"}
          </Button>
        </>
      }
    >
      <form
        id="variable-form"
        onSubmit={submit}
        style={{ display: "grid", gap: 16 }}
      >
        <Field
          label={copy?.fields?.[0]?.label ?? "Name"}
          htmlFor="variable-name"
          hint="Your site sends this name with its request."
          required
        >
          <Input
            id="variable-name"
            value={name}
            placeholder={copy?.fields?.[0]?.placeholder ?? "country"}
            onChange={(event) => setName(event.target.value)}
            autoFocus
          />
        </Field>
        <Field
          label={copy?.fields?.[1]?.label ?? "Type"}
          htmlFor="variable-type"
        >
          <Select
            id="variable-type"
            value={type}
            onChange={(event) => setType(event.target.value)}
            options={types}
          />
        </Field>
      </form>
    </Modal>
  );
}
