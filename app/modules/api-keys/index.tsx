import {
  Alert,
  Button,
  ConfirmModal,
  CopyValue,
  DataTable,
  EmptyState,
  ErrorState,
  formatDate,
  LoadingRows,
  Modal,
  PageBody,
  toast,
} from "@operonstudio/ui";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useState } from "react";
import { getPageContentOptions } from "#/common/api/content-api";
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
  const { data: copy } = useQuery(getPageContentOptions("api-keys"));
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
    onError: () => toast.error("The key was not made. Try again."),
  });
  const revoke = useMutation({
    ...revokeApiKeyOptions,
    onSuccess: () => {
      refresh();
      toast.success("Key revoked");
    },
    onError: () => toast.error("The key was not revoked. Try again."),
  });

  // One row per key. A project holds two while a new one is rolled out, and
  // each needs its own Revoke.
  const rows = (projects.data ?? []).flatMap((project): KeyRow[] =>
    project.keys?.length
      ? project.keys.map((key) => ({ project, key }))
      : [{ project }],
  );

  return (
    <Page copy="api-keys" crumbs={[{ label: "API keys" }]}>
      <PageBody intro={copy?.page.subtitle}>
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
                cell: ({ project }) => project.name,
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
                cell: ({ key }) => key && formatDate(key.createdAt),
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
                        onClick={() =>
                          activeEnvironment &&
                          create.mutate({
                            projectId: row.project.id,
                            req: { environmentId: activeEnvironment.id },
                          })
                        }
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
              This is the only time the key is shown.
            </Alert>
            <CopyValue value={revealed.plaintextValue} label="key" />
          </div>
        )}
      </Modal>
    </Page>
  );
};
