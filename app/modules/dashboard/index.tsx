import {
  CopyValue,
  DailyBars,
  ErrorState,
  LoadingRows,
  PageBody,
  Panel,
  StatTile,
} from "@operonstudio/ui";
import { useNavigate } from "@tanstack/react-router";
import { DELIVERY_BASE_URL, HOMEPAGE_URL } from "#/common/consoles";
import { Page } from "#/components/page";
import { useDashboard } from "./hooks";
import * as classes from "./style";

const SNIPPET = `curl ${DELIVERY_BASE_URL}/api/content/<project>/<collection> \\
  -H "x-Operon-key: <your key>"`;

/** What the workspace holds, and how much it has served. Every figure is measured. */
export const DashboardPage = () => {
  const navigate = useNavigate();
  const { usage, daily, isPending, isError, refetch } = useDashboard();

  const week = daily.reduce((sum, point) => sum + point.count, 0);

  return (
    <Page copy="dashboard" crumbs={[{ label: "Usage" }]}>
      <PageBody intro="How often your sites fetched content, and what this workspace holds.">
        {isError ? (
          <ErrorState title="Usage did not load" onRetry={refetch} />
        ) : isPending || !usage ? (
          <LoadingRows rows={3} height={96} />
        ) : (
          <>
            <div {...classes.tilesStyle}>
              <StatTile
                label="Requests"
                value={usage.apiRequests.toLocaleString()}
                footer="All time"
              />
              <StatTile
                label="Projects"
                value={usage.projects.toLocaleString()}
                footer="Holding content"
                onClick={() => navigate({ to: "/projects" })}
              />
              <StatTile
                label="Collections"
                value={usage.collections.toLocaleString()}
                footer="In all projects"
                onClick={() => navigate({ to: "/projects" })}
              />
              <StatTile
                label="API keys"
                value={usage.apiKeys.toLocaleString()}
                footer="In all environments"
                onClick={() =>
                  window.location.assign(`${HOMEPAGE_URL}/studio/keys`)
                }
              />
            </div>

            <Panel
              title={week > 0 ? "Requests per day" : "No requests this week"}
            >
              {week > 0 ? (
                <div {...classes.chartStyle}>
                  <DailyBars label="Requests per day" points={daily} />
                </div>
              ) : (
                <div {...classes.guideStyle}>
                  <p {...classes.guideTextStyle}>
                    Publish a collection, then fetch it with a project key. The
                    first request shows up here.
                  </p>
                  <div {...classes.snippetStyle}>
                    <pre {...classes.codeStyle}>{SNIPPET}</pre>
                    <CopyValue value={SNIPPET} label="request">
                      {null}
                    </CopyValue>
                  </div>
                </div>
              )}
            </Panel>
          </>
        )}
      </PageBody>
    </Page>
  );
};
