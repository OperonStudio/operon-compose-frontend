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
  getApiKeysOptions,
  type ProjectWithKeys,
  type RegenerateKeyResult,
  regenerateApiKeyOptions,
} from "./api";
import * as classes from "./style";

export const ApiKeysPage = () => {
  useActiveScope();
  const can = useCan();
  const queryClient = useQueryClient();
  const { activeEnvironment } = useActiveEnvironment();
  const projects = useQuery(getApiKeysOptions());
  const { data: copy } = useQuery(getPageContentOptions("api-keys"));
  const [target, setTarget] = useState<ProjectWithKeys | null>(null);
  const [revealed, setRevealed] = useState<RegenerateKeyResult | null>(null);
  const place = activeEnvironment?.name ?? "this environment";

  const regenerate = useMutation({
    ...regenerateApiKeyOptions,
    onSuccess: (key) => {
      setRevealed(key);
      queryClient.invalidateQueries({ queryKey: getApiKeysOptions().queryKey });
    },
    onError: () => toast.error("The key was not made. Try again."),
  });

  const hasKey = (project: ProjectWithKeys | null) =>
    Boolean(project?.keys?.length);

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
        ) : projects.data.length === 0 ? (
          <EmptyState
            title="No projects yet"
            description="Create a project first. Each one gets its own key in each environment."
          />
        ) : (
          <DataTable
            label={`API keys in ${place}`}
            rows={projects.data}
            rowKey={(project) => project.id}
            columns={[
              {
                key: "project",
                header: "Project",
                cell: (project) => project.name,
              },
              {
                key: "key",
                header: `Key in ${place}`,
                cell: (project) =>
                  hasKey(project) ? (
                    <span {...classes.prefixStyle}>
                      {project.keys[0].prefix || "opc_…"}
                    </span>
                  ) : (
                    <span {...classes.noneStyle}>None yet</span>
                  ),
              },
              {
                key: "created",
                header: "Created",
                cell: (project) =>
                  hasKey(project) && formatDate(project.keys[0].createdAt),
              },
              {
                key: "actions",
                header: "",
                align: "right",
                cell: (project) =>
                  can("owner") && (
                    <Button
                      variant="outline"
                      size="sm"
                      disabled={!activeEnvironment || regenerate.isPending}
                      aria-label={`${hasKey(project) ? "Replace" : "Create"} the key of ${project.name}`}
                      onClick={() => setTarget(project)}
                    >
                      {hasKey(project) ? "Replace" : "Create key"}
                    </Button>
                  ),
              },
            ]}
          />
        )}
      </PageBody>

      <ConfirmModal
        isOpen={target !== null}
        onClose={() => setTarget(null)}
        onConfirm={() =>
          target &&
          activeEnvironment &&
          regenerate.mutate({
            projectId: target.id,
            req: { environmentId: activeEnvironment.id },
          })
        }
        title={
          hasKey(target)
            ? `Replace the key of ${target?.name}?`
            : `Create a key for ${target?.name}?`
        }
        message={
          hasKey(target)
            ? `Anything using the current key in ${place} stops working straight away. You see the new key once.`
            : `This key reads what ${target?.name} publishes in ${place}. You see it once, so copy it before closing.`
        }
        confirmText={hasKey(target) ? "Replace key" : "Create key"}
        isDestructive={hasKey(target)}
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
