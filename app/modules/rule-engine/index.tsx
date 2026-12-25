import {
  distinctNames,
  EmptyState,
  ErrorState,
  LoadingRows,
  PageBody,
} from "@operonstudio/ui";
import { useQuery } from "@tanstack/react-query";
import { Link, Outlet, useParams } from "@tanstack/react-router";
import { useActiveScope } from "#/common/use-active-scope";
import { Page } from "#/components/page";
import { getProjectsOptions } from "#/modules/project/api";
import { getCollectionsOptions } from "#/modules/project/projectId/api";
import * as classes from "./style";

/** The rules of every project, with the ones being looked at on the right. */
export const RuleEngineLayout = () => {
  useActiveScope();
  const projects = useQuery(getProjectsOptions());
  const { projectId, collectionId } = useParams({ strict: false }) as {
    projectId?: string;
    collectionId?: string;
  };
  const names = distinctNames(projects.data ?? []);
  const project = projects.data?.find((p) => p.id === projectId);
  const collections = useQuery(getCollectionsOptions(projectId ?? ""));
  const collection = collections.data?.find((c) => c.id === collectionId);

  const list = () => {
    if (projects.isError) {
      return <ErrorState onRetry={() => projects.refetch()} />;
    }
    if (projects.isPending) return <LoadingRows height={34} />;
    return projects.data.map((p) => (
      <div key={p.id}>
        <Link
          to="/rule-engine/$projectId"
          params={{ projectId: p.id }}
          activeOptions={{ exact: true }}
          {...classes.itemStyle}
        >
          {names[p.id] ?? p.name}
        </Link>
        {p.id === projectId && (
          <div {...classes.nestedStyle}>
            {collections.data?.map((c) => (
              <Link
                key={c.id}
                to="/rule-engine/$projectId/$collectionId"
                params={{ projectId: p.id, collectionId: c.id ?? "" }}
                {...classes.itemStyle}
              >
                {c.name}
              </Link>
            ))}
            {collections.data?.length === 0 && (
              <span {...classes.noneStyle}>No collections</span>
            )}
          </div>
        )}
      </div>
    ));
  };

  return (
    <Page
      copy="rule-engine"
      crumbs={
        project
          ? [
              { label: "Rules", to: "/rule-engine" },
              ...(collection
                ? [
                    { label: project.name, to: `/rule-engine/${projectId}` },
                    { label: collection.name },
                  ]
                : [{ label: project.name }]),
            ]
          : [{ label: "Rules" }]
      }
    >
      {projects.data?.length === 0 ? (
        <EmptyState
          title="No projects yet"
          description="Rules decide which visitor sees which content, so they start with a project that has some."
        />
      ) : (
        <div {...classes.columnsStyle}>
          <nav {...classes.listStyle} aria-label="Projects and collections">
            {list()}
          </nav>
          <PageBody>
            <Outlet />
          </PageBody>
        </div>
      )}
    </Page>
  );
};
