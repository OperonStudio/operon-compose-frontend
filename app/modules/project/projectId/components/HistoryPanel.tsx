import {
  Badge,
  Button,
  Card,
  EmptyState,
  ErrorState,
  LoadingRows,
} from "@operonstudio/ui";
import { useQuery } from "@tanstack/react-query";
import { useState } from "react";
import {
  getVersionDiffOptions,
  type VersionKind,
  type VersionSummary,
} from "#/modules/project/projectId/content-api";
import { ContentChanges } from "./diff";
import * as classes from "./style";

interface HistoryPanelProps {
  projectId: string;
  collectionId: string;
  versions: VersionSummary[];
  isPending: boolean;
  isError: boolean;
  onRetry: () => void;
  isRollingBack: boolean;
  /** Absent when this person may not restore a version. */
  onRollback?: (version: number) => void;
}

const KIND_LABEL: Record<VersionKind, string> = {
  created: "Created",
  modified: "Changed",
  promoted: "Promoted",
  restored: "Restored",
};

/** Every version, and what the chosen one changed. */
export const HistoryPanel = ({
  projectId,
  collectionId,
  versions,
  isPending,
  isError,
  onRetry,
  isRollingBack,
  onRollback,
}: HistoryPanelProps) => {
  const [chosen, setChosen] = useState<number | null>(null);
  const current = versions[0];
  const active = versions.find((v) => v.version === chosen) ?? current;

  const diff = useQuery(
    getVersionDiffOptions(projectId, collectionId, active?.version ?? null),
  );

  if (isError) {
    return <ErrorState title="The versions did not load" onRetry={onRetry} />;
  }
  if (isPending) return <LoadingRows />;
  if (!active) {
    return (
      <EmptyState
        title="No versions yet"
        description="Publishing starts the history. Every version after that can be compared and restored."
      />
    );
  }

  return (
    <div {...classes.historyStyle}>
      <div {...classes.railStyle}>
        {versions.map((entry) => (
          <Card
            key={entry.id}
            padding="sm"
            shadow={entry === active ? "none" : "sm"}
            selected={entry === active}
            aria-pressed={entry === active}
            onClick={() => setChosen(entry.version)}
            className={classes.railCardStyle.className}
          >
            <span {...classes.railTopStyle}>
              Version {entry.version}
              {entry === current && (
                <Badge color="success" dot>
                  Live
                </Badge>
              )}
            </span>
            <span {...classes.variantWhenStyle}>
              {KIND_LABEL[entry.kind] ?? entry.kind} by {author(entry)},{" "}
              {relativeTime(entry.createdAt)}
            </span>
          </Card>
        ))}
      </div>

      <div {...classes.detailStyle}>
        <div {...classes.detailHeadStyle}>
          <div>
            <h2 {...classes.headingStyle}>
              {active.note || `What version ${active.version} changed`}
            </h2>
            <p {...classes.quietStyle}>{describe(active)}</p>
          </div>
          {active !== current && onRollback && (
            <Button
              variant="outline"
              loading={isRollingBack}
              onClick={() => onRollback(active.version)}
            >
              Restore this version
            </Button>
          )}
        </div>

        {diff.isError ? (
          <ErrorState onRetry={() => diff.refetch()} />
        ) : diff.isPending ? (
          <LoadingRows rows={3} />
        ) : diff.data.variants.length === 0 ? (
          <p {...classes.quietStyle}>
            This version changed the rules, not the content.
          </p>
        ) : (
          <ContentChanges diff={diff.data} />
        )}
      </div>
    </div>
  );
};

const author = (entry: VersionSummary) =>
  entry.createdByName || entry.createdBy || "someone";

const plural = (count: number, noun: string) =>
  `${count} ${noun}${count === 1 ? "" : "s"}`;

function describe(entry: VersionSummary): string {
  const parts = [
    `${author(entry)}, ${new Date(entry.createdAt).toLocaleString()}`,
  ];
  if (entry.sourceVersion) parts.push(`from version ${entry.sourceVersion}`);
  if (entry.ruleCount > 0) parts.push(plural(entry.ruleCount, "rule"));
  if (entry.variantKeys.length > 1) {
    parts.push(plural(entry.variantKeys.length, "variant"));
  }
  return parts.join(", ");
}

/** "7 minutes ago" says whether something is recent faster than a date does. */
function relativeTime(iso: string): string {
  const seconds = Math.round((Date.now() - new Date(iso).getTime()) / 1000);
  if (seconds < 60) return "just now";
  const minutes = Math.round(seconds / 60);
  if (minutes < 60) return `${plural(minutes, "minute")} ago`;
  const hours = Math.round(minutes / 60);
  if (hours < 24) return `${plural(hours, "hour")} ago`;
  return `${plural(Math.round(hours / 24), "day")} ago`;
}
