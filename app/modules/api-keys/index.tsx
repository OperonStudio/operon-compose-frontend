import {
  Alert,
  Button,
  ConfirmModal,
  CopyValue,
  DataTable,
  distinctNames,
  EmptyState,
  ErrorState,
  errorText,
  formatDateTime,
  LoadingRows,
  Modal,
  PageBody,
  PromptModal,
  toast,
} from "@operonstudio/ui";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useState } from "react";
import { useActiveScope } from "#/common/use-active-scope";
import { Page } from "#/components/page";
import { useActiveEnvironment, useCan } from "#/modules/workspace/hooks";
import {
  type ApiKey,
  getApiKeysOptions,
  type RegenerateKeyResult,
  regenerateApiKeyOptions,
  revokeApiKeyOptions,
} from "./api";
import * as classes from "./style";

interface KeyRow {
  project: { id: string; name: string };
  key?: ApiKey;
}

export const ApiKeysPage = () => {
  useActiveScope();
  const can = useCan();
  const queryClient = useQueryClient();
  const { activeEnvironment } = useActiveEnvironment();
  const projects = useQuery(getApiKeysOptions());
  const [naming, setNaming] = useState<KeyRow["project"] | null>(null);
  const [revoking, setRevoking] = useState<KeyRow | null>(null);
  const [revealed, setRevealed] = useState<RegenerateKeyResult | null>(null);
  const place = activeEnvironment?.name ?? "this environment";

  const refresh = () =>
    queryClient.invalidateQueries({ queryKey: getApiKeysOptions().queryKey });
  const create = useMutation({
    ...regenerateApiKeyOptions,
    onSuccess: (key) => {
      refresh();
      setRevealed(key);
    },
    onError: (err) =>
      toast.error(errorText(err, "The key was not made. Try again.")),
  });
  const revoke = useMutation({
    ...revokeApiKeyOptions,
    onSuccess: () => {
      refresh();
      toast.success("Key revoked");
    },
    onError: () => toast.error("The key was not revoked. Try again."),
  });

  const names = distinctNames(projects.data ?? []);
  // One row per key. A project holds two while a new one is rolled out, and
  // each needs its own Revoke.
  const rows = (projects.data ?? []).flatMap((project): KeyRow[] => {
    const keys = (project.keys ?? []).filter((key) => !key.kind);
    return keys.length ? keys.map((key) => ({ project, key })) : [{ project }];
  });

  return (
    <Page copy="api-keys" crumbs={[{ label: "API keys" }]}>
      <PageBody intro="Your site sends one of these keys to fetch what a project publishes in this environment.">
        {projects.isError ? (
          <ErrorState
            title="The keys did not load"
            onRetry={() => projects.refetch()}
          />
        ) : projects.isPending ? (
          <LoadingRows />
        ) : rows.length === 0 ? (
          <EmptyState
            title="No projects yet"
            description="Create a project first. Each one gets its own key in each environment."
          />
        ) : (
          <DataTable
            label={`API keys in ${place}`}
            rows={rows}
            rowKey={({ project, key }) => key?.id ?? project.id}
            columns={[
              {
                key: "project",
                header: "Project",
                cell: ({ project }) => names[project.id],
              },
              {
                key: "name",
                header: "Name",
                cell: ({ key }) =>
                  key &&
                  (key.name || <span {...classes.noneStyle}>No name</span>),
              },
              {
                key: "key",
                header: `Key in ${place}`,
                cell: ({ key }) =>
                  key ? (
                    <span {...classes.prefixStyle}>
                      {key.prefix || "opc_…"}
                    </span>
                  ) : (
                    <span {...classes.noneStyle}>None yet</span>
                  ),
              },
              {
                key: "created",
                header: "Created",
                cell: ({ key }) => key && formatDateTime(key.createdAt),
              },
              {
                key: "actions",
                header: "",
                align: "right",
                cell: (row) =>
                  can("owner") && (
                    <>
                      <Button
                        variant="outline"
                        size="sm"
                        disabled={!activeEnvironment || create.isPending}
                        aria-label={`Create a key for ${row.project.name}`}
                        onClick={() => setNaming(row.project)}
                      >
                        New key
                      </Button>
                      {row.key && (
                        <Button
                          variant="ghost"
                          size="sm"
                          aria-label={`Revoke ${row.key.prefix}`}
                          onClick={() => setRevoking(row)}
                        >
                          Revoke
                        </Button>
                      )}
                    </>
                  ),
              },
            ]}
          />
        )}
      </PageBody>

      <PromptModal
        isOpen={naming !== null}
        onClose={() => setNaming(null)}
        onSubmit={(name) =>
          naming &&
          activeEnvironment &&
          create.mutate({
            projectId: naming.id,
            req: { environmentId: activeEnvironment.id, name: name.trim() },
          })
        }
        title={`New key for ${naming?.name} in ${place}`}
        message="Name it after where it will be used, so you know which one to revoke later."
        placeholder="Website"
        submitText="Create key"
      />
      <ConfirmModal
        isOpen={revoking !== null}
        onClose={() => setRevoking(null)}
        onConfirm={() =>
          revoking?.key &&
          revoke.mutate({
            projectId: revoking.project.id,
            keyId: revoking.key.id,
          })
        }
        title={`Revoke ${revoking?.key?.prefix}?`}
        message={`Anything still using this key of ${revoking?.project.name} stops working straight away.`}
        confirmText="Revoke key"
        isDestructive
      />

      <Modal
        isOpen={revealed !== null}
        onClose={() => setRevealed(null)}
        closeOnOverlayClick={false}
        title="Copy your new key"
        size="md"
        footer={
          <Button onClick={() => setRevealed(null)}>I have saved it</Button>
        }
      >
        {revealed && (
          <div {...classes.revealStyle}>
            <Alert variant="warning">
              This is the only time the key is shown. An older key keeps working
              until you revoke it.
            </Alert>
            <CopyValue value={revealed.plaintextValue} label="key" />
          </div>
        )}
      </Modal>
    </Page>
  );
};
