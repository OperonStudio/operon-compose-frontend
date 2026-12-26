import {
  Badge,
  Button,
  CopyValue,
  EmptyState,
  ErrorState,
  errorText,
  LoadingRows,
  PageBody,
  PromptModal,
  Tabs,
  toast,
} from "@operonstudio/ui";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useNavigate, useParams, useSearch } from "@tanstack/react-router";
import { useState } from "react";
import { getActiveScope } from "#/common/active-scope";
import { queryKeys } from "#/common/api/query-keys";
import { deliveryAddress } from "#/common/consoles";
import { Page } from "#/components/page";
import { RulesPanel } from "#/modules/rule-engine/collection";
import { useActiveEnvironment, useCan } from "#/modules/workspace/hooks";
import { useProject } from "../hooks";
import { createCollectionOptions, getCollectionOptions } from "./api";
import { ContentEditor } from "./components/ContentEditor";
import { HistoryPanel } from "./components/HistoryPanel";
import { PromotePanel } from "./components/PromotePanel";
import { SiteCode } from "./components/SiteCode";
import { VisitorPreview } from "./components/VisitorPreview";
import {
  getVersionsOptions,
  rollbackOptions,
  saveVersionOptions,
} from "./content-api";
import * as classes from "./style";

export const ProjectIdPage = () => {
  const { projectId } = useParams({ from: "/projects/$projectId/" });
  const { collection: requested } = useSearch({
    from: "/projects/$projectId/",
  });
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const can = useCan();
  const { environments, activeEnvironment } = useActiveEnvironment();
  const { project, name, collections, group } = useProject(projectId);
  const [isAdding, setIsAdding] = useState(false);

  const selected =
    collections.data?.find((c) => c.id === requested) ?? collections.data?.[0];
  const collectionId = selected?.id ?? "";

  const view = useQuery(getCollectionOptions(projectId, collectionId));
  const versions = useQuery(getVersionsOptions(projectId, collectionId));

  // Content, history and the comparisons all move together after a write.
  const refresh = () => {
    const { workspaceId, environmentId } = getActiveScope();
    return queryClient.invalidateQueries({
      queryKey: queryKeys.collections(workspaceId, environmentId, projectId),
    });
  };

  const createCollection = useMutation({
    ...createCollectionOptions(projectId),
    onSuccess: async (created) => {
      await refresh();
      navigate({
        to: "/projects/$projectId",
        params: { projectId },
        search: { collection: created.id },
      });
    },
    onError: (err: Error) =>
      toast.error(errorText(err, "The collection was not created.")),
  });

  const saveVersion = useMutation({
    ...saveVersionOptions(projectId, collectionId),
    onSuccess: (published) => {
      refresh();
      toast.success(`Version ${published.version} is live`);
    },
    onError: (err: Error) =>
      toast.error(errorText(err, "Nothing was published. Try again.")),
  });

  const rollback = useMutation({
    ...rollbackOptions(projectId, collectionId),
    onSuccess: (published) => {
      refresh();
      toast.success(`Restored as version ${published.version}`);
    },
    onError: (err: Error) =>
      toast.error(errorText(err, "The version was not restored. Try again.")),
  });

  const add = can("editor") ? () => setIsAdding(true) : undefined;
  const version = view.data?.version ?? 0;

  // The key is never in this address. It selects the environment, and a secret
  // in a URL ends up in browser history, proxy logs and referrer headers.
  const address =
    project.data && selected
      ? deliveryAddress(project.data.name, selected.name)
      : "";

  const body = () => {
    if (collections.isError || view.isError) {
      return (
        <ErrorState
          title="This content did not load"
          onRetry={() => {
            collections.refetch();
            if (collectionId) view.refetch();
          }}
        />
      );
    }
    if (collections.isPending || (collectionId && view.isPending)) {
      return (
        <PageBody>
          <LoadingRows rows={6} />
        </PageBody>
      );
    }
    if (!selected || !view.data) {
      return (
        <EmptyState
          title="No collections yet"
          description="A collection is one piece of content your site fetches by name, such as a hero or a pricing table."
          action={add && <Button onClick={add}>Add collection</Button>}
        />
      );
    }
    return (
      <Tabs
        fill
        tabs={[
          {
            label: "Variants",
            content: (
              <div {...classes.columnsStyle}>
                <ContentEditor
                  key={`${collectionId}-${version}`}
                  variants={
                    view.data.variants?.length
                      ? view.data.variants
                      : [{ key: "default", data: {} }]
                  }
                  rules={view.data.ruleEngine.decisions}
                  version={version}
                  canEdit={can("editor")}
                  isSaving={saveVersion.isPending}
                  onSave={(variants) => saveVersion.mutate({ variants })}
                />
                <VisitorPreview
                  projectId={projectId}
                  collectionId={collectionId}
                  version={version}
                  rules={view.data.ruleEngine.decisions}
                />
              </div>
            ),
          },
          {
            label: "Rules",
            content: (
              <div {...classes.paneStyle}>
                <RulesPanel projectId={projectId} collectionId={collectionId} />
              </div>
            ),
          },
          {
            label: "Versions",
            content: (
              <div {...classes.paneStyle}>
                <HistoryPanel
                  projectId={projectId}
                  collectionId={collectionId}
                  versions={versions.data ?? []}
                  isPending={versions.isPending}
                  isError={versions.isError}
                  onRetry={() => versions.refetch()}
                  isRollingBack={rollback.isPending}
                  onRollback={
                    can("owner")
                      ? (version) => rollback.mutate({ version })
                      : undefined
                  }
                />
              </div>
            ),
          },
          {
            label: "Promote",
            content: (
              <div {...classes.paneStyle}>
                <PromotePanel
                  projectId={projectId}
                  collectionId={collectionId}
                  environments={environments}
                  currentEnvironmentId={activeEnvironment?.id ?? ""}
                  canPromote={can("owner")}
                  onPromoted={refresh}
                />
              </div>
            ),
          },
          {
            label: "Show this on your site",
            content: (
              <div {...classes.paneStyle}>
                <SiteCode
                  project={project.data?.name ?? ""}
                  collection={selected?.name ?? ""}
                  environment={activeEnvironment?.name ?? "this environment"}
                  rules={view.data.ruleEngine.decisions}
                />
              </div>
            ),
          },
        ]}
      />
    );
  };

  return (
    <Page
      copy="project-details"
      crumbs={[
        { label: "Content", to: "/projects" },
        ...(selected
          ? [
              { label: name, to: `/projects/${projectId}` },
              { label: selected.name },
            ]
          : [{ label: name }]),
      ]}
      group={group(collectionId)}
      status={
        view.data &&
        (version > 0 ? (
          <Badge color="success" dot>
            Version {version}
          </Badge>
        ) : (
          <Badge color="neutral">Not published</Badge>
        ))
      }
      actions={
        <>
          {address && (
            <>
              <CopyValue value={address} label="delivery address">
                {null}
              </CopyValue>
              <CopyValue value={collectionId} label="collection ID">
                ID
              </CopyValue>
            </>
          )}
          {add && selected && (
            <Button variant="outline" size="sm" onClick={add}>
              Add collection
            </Button>
          )}
        </>
      }
    >
      {body()}
      <PromptModal
        isOpen={isAdding}
        onClose={() => setIsAdding(false)}
        onSubmit={(value) =>
          createCollection.mutate({ name: value.trim(), data: {} })
        }
        title="Add a collection"
        message="Your site fetches a collection by its name, so pick one that will not change."
        placeholder="hero"
        submitText="Add"
      />
    </Page>
  );
};
