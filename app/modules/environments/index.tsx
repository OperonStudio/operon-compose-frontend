import { Copy, FileEdit, Plus, Trash2 } from "@operonstudio/icons";
import { Badge, Box, Button, Card, toast } from "@operonstudio/ui";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useState } from "react";
import { getPageContentOptions } from "#/common/api/content-api";
import { activeScope, queryKeys } from "#/common/api/query-keys";
import { resolveIcon } from "#/common/icon-map";
import { useActiveScope } from "#/common/use-active-scope";
import { ConfirmModal } from "#/components/confirm-modal";
import { useHeaderActions } from "#/contexts/header-actions";
import {
  createEnvironmentOptions,
  deleteEnvironmentOptions,
  getEnvironmentsOptions,
  updateEnvironmentOptions,
} from "./api";
import { DefineEnvironmentModal } from "./components/DefineEnvironmentModal";
import * as classes from "./style";
import type { Environment } from "./types";

export const EnvironmentsPage = () => {
  // Subscribes to the active workspace and environment. The queries below
  // are keyed by them, so this component has to re-render when they resolve.
  const { environmentId } = useActiveScope();
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [selectedEnvironment, setSelectedEnvironment] =
    useState<Environment | null>(null);
  const [envToDelete, setEnvToDelete] = useState<string | null>(null);

  const queryClient = useQueryClient();

  const { data: environments = [], isLoading } = useQuery(
    getEnvironmentsOptions(),
  );
  const { data: pageData } = useQuery(getPageContentOptions("environments"));

  const emptyState = pageData?.content?.emptyState;
  const modals = pageData?.modals;
  const EmptyStateIcon = resolveIcon(emptyState?.icon);

  const { mutate: createEnvironment } = useMutation({
    ...createEnvironmentOptions,
    onSuccess: () => {
      toast.success("Environment created successfully!");
      queryClient.invalidateQueries({
        queryKey: queryKeys.environments(activeScope().workspaceId),
      });
    },
    onError: () => toast.error("Failed to create environment."),
  });

  const { mutate: updateEnvironment } = useMutation({
    ...updateEnvironmentOptions,
    onSuccess: () => {
      toast.success("Environment updated successfully!");
      queryClient.invalidateQueries({
        queryKey: queryKeys.environments(activeScope().workspaceId),
      });
    },
    onError: () => toast.error("Failed to update environment."),
  });

  const { mutate: deleteEnvironment, isPending: isDeleting } = useMutation({
    ...deleteEnvironmentOptions,
    onSuccess: () => {
      toast.success("Environment deleted successfully!");
      queryClient.invalidateQueries({
        queryKey: queryKeys.environments(activeScope().workspaceId),
      });
      setEnvToDelete(null);
    },
    onError: () => toast.error("Failed to delete environment."),
  });

  useHeaderActions({
    create_env: () => {
      setSelectedEnvironment(null);
      setIsModalOpen(true);
    },
  });

  const handleSave = (envData: Partial<Environment>) => {
    if (envData.id) {
      updateEnvironment({
        id: envData.id,
        req: { name: envData.name, description: envData.description },
      });
    } else {
      createEnvironment({
        name: envData.name || "",
        description: envData.description,
      });
    }
  };

  if (isLoading) {
    return <Box {...classes.pageContainerStyle}>Loading Environments...</Box>;
  }

  const isEmpty = !environments || environments.length === 0;

  return (
    <Box {...classes.pageContainerStyle}>
      {isEmpty ? (
        /* ── Empty state ── */
        <Box {...classes.emptyStateStyle}>
          <Box {...classes.emptyIconStyle}>
            <EmptyStateIcon size={28} />
          </Box>
          <Box>
            <Box {...classes.emptyTitleStyle}>
              {emptyState?.title ?? "No environments yet"}
            </Box>
            <Box {...classes.emptyBodyStyle}>
              {/* Rendered as text: this copy comes from a Compose collection,
                  which any workspace editor can change, so it must not be able
                  to inject markup into the console. */}
              {emptyState?.description ??
                "Environments are deployment targets such as development, staging or production. Every project lives inside one, and you need at least one before you can generate API keys."}
            </Box>
          </Box>
          <Button
            onClick={() => {
              setSelectedEnvironment(null);
              setIsModalOpen(true);
            }}
            startIcon={<Plus size={16} />}
          >
            {emptyState?.actionLabel ?? "Create First Environment"}
          </Button>
        </Box>
      ) : (
        /* ── Environment grid ── */
        <Box {...classes.gridStyle}>
          {environments.map((env) => (
            <Card key={env.id} padding="md" shadow="none" interactive>
              <Box {...classes.environmentCardBodyStyle}>
                <Box {...classes.environmentHeadStyle}>
                  <Box {...classes.environmentNameStyle} title={env.name}>
                    {env.name}
                  </Box>
                  {env.id === environmentId && (
                    <Badge variant="outline" color="success">
                      Active
                    </Badge>
                  )}
                </Box>

                {env.description ? (
                  <Box {...classes.environmentDescriptionStyle}>
                    {env.description}
                  </Box>
                ) : (
                  <Box {...classes.environmentNoDescriptionStyle}>
                    No description yet.
                  </Box>
                )}

                {/* The id is what an API call and a support thread both need,
                    and it is nowhere else on this screen. */}
                <Box {...classes.environmentIdRowStyle}>
                  <Box {...classes.environmentIdStyle} title={env.id}>
                    {env.id}
                  </Box>
                  <Button
                    variant="ghost"
                    size="sm"
                    iconOnly
                    aria-label={`Copy the id of ${env.name}`}
                    title="Copy environment id"
                    onClick={() => {
                      void navigator.clipboard?.writeText(env.id);
                      toast.success("Environment id copied");
                    }}
                  >
                    <Copy size={13} />
                  </Button>
                </Box>

                <Box {...classes.environmentActionsStyle}>
                  <Button
                    variant="ghost"
                    size="sm"
                    startIcon={<FileEdit size={14} />}
                    onClick={() => {
                      setSelectedEnvironment(env);
                      setIsModalOpen(true);
                    }}
                  >
                    Edit
                  </Button>
                  <Button
                    variant="ghost"
                    size="sm"
                    startIcon={<Trash2 size={14} />}
                    onClick={() => setEnvToDelete(env.id)}
                  >
                    Delete
                  </Button>
                </Box>
              </Box>
            </Card>
          ))}
        </Box>
      )}

      <DefineEnvironmentModal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        environment={selectedEnvironment}
        onSave={handleSave}
      />

      <ConfirmModal
        isOpen={!!envToDelete}
        onClose={() => setEnvToDelete(null)}
        onConfirm={() => {
          if (envToDelete) deleteEnvironment(envToDelete);
        }}
        title={modals?.delete?.title ?? "Delete Environment"}
        message={
          modals?.delete?.message ??
          "Are you sure you want to delete this environment? Any API keys linked to it will stop working."
        }
        confirmText={
          isDeleting
            ? "Deleting..."
            : (modals?.delete?.confirmLabel ?? "Delete")
        }
        isDestructive={modals?.delete?.isDestructive ?? true}
      />
    </Box>
  );
};
