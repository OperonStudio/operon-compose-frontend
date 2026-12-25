import {
  CopyValue,
  DailyBars,
  ErrorState,
  LoadingRows,
  PageBody,
  Panel,
  StatTile,
} from "@operonstudio/ui";
import { useQuery } from "@tanstack/react-query";
import { useNavigate } from "@tanstack/react-router";
import { getPageContentOptions } from "#/common/api/content-api";
import { DELIVERY_BASE_URL } from "#/common/consoles";
import { Page } from "#/components/page";
import { useDashboard } from "./hooks";
import * as classes from "./style";

const SNIPPET = `curl ${DELIVERY_BASE_URL}/api/content/<project>/<collection> \\
  -H "x-Operon-key: <your key>"`;

/** What the workspace holds, and how much it has served. Every figure is measured. */
export const DashboardPage = () => {
  const navigate = useNavigate();
  const { usage, daily, isPending, isError, refetch } = useDashboard();
  const { data: copy } = useQuery(getPageContentOptions("dashboard"));

  const week = daily.reduce((sum, point) => sum + point.count, 0);

  return (
    <Page copy="dashboard" crumbs={[{ label: "Usage" }]}>
      <PageBody intro={copy?.page.subtitle}>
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
                onClick={() => navigate({ to: "/projects" })}
              />
              <StatTile
                label="Collections"
                value={usage.collections.toLocaleString()}
                onClick={() => navigate({ to: "/projects" })}
              />
              <StatTile
                label="API keys"
                value={usage.apiKeys.toLocaleString()}
                onClick={() => navigate({ to: "/api-keys" })}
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
