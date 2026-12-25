import {
  Button,
  ConfirmModal,
  EmptyState,
  ErrorState,
  errorText,
  Field,
  LoadingRows,
  Select,
  toast,
} from "@operonstudio/ui";
import { useMutation, useQuery } from "@tanstack/react-query";
import { useState } from "react";
import type { Environment } from "#/modules/environments/types";
import { getDiffOptions, promoteOptions } from "../content-api";
import { ContentChanges } from "./diff";
import * as classes from "./style";

interface PromotePanelProps {
  projectId: string;
  collectionId: string;
  environments: Environment[];
  currentEnvironmentId: string;
  canPromote: boolean;
  onPromoted: () => void;
}

/**
 * Copies this environment's version into another one, after showing exactly
 * which fields would change there.
 */
export const PromotePanel = ({
  projectId,
  collectionId,
  environments,
  currentEnvironmentId,
  canPromote,
  onPromoted,
}: PromotePanelProps) => {
  const targets = environments.filter((e) => e.id !== currentEnvironmentId);
  const [chosen, setChosen] = useState("");
  const [isConfirming, setIsConfirming] = useState(false);
  const target = targets.find((e) => e.id === chosen);
  const here =
    environments.find((e) => e.id === currentEnvironmentId)?.name ??
    "this environment";

  const diff = useQuery(getDiffOptions(projectId, collectionId, chosen));
  const promote = useMutation({
    ...promoteOptions(projectId, collectionId),
    onSuccess: (published) => {
      onPromoted();
      toast.success(`${target?.name} is now on version ${published.version}`);
    },
    onError: (err: Error) =>
      toast.error(errorText(err, "Nothing was promoted. Try again.")),
  });

  if (targets.length === 0) {
    return (
      <EmptyState
        title="There is only one environment"
        description="Add another environment to copy content into it."
      />
    );
  }

  return (
    <div {...classes.promoteStyle}>
      <div {...classes.promoteHeadStyle}>
        <div {...classes.targetStyle}>
          <Field label={`Copy ${here} into`} htmlFor="promote-target">
            <Select
              id="promote-target"
              value={chosen}
              onChange={(event) => setChosen(event.target.value)}
              options={[
                { value: "", label: "Choose an environment" },
                ...targets.map((e) => ({ value: e.id, label: e.name })),
              ]}
            />
          </Field>
        </div>
        {target &&
          canPromote &&
          diff.data &&
          !diff.data.identical &&
          !diff.data.fromMissing && (
            <Button
              loading={promote.isPending}
              onClick={() => setIsConfirming(true)}
            >
              Promote to {target.name}
            </Button>
          )}
      </div>

      {!target ? (
        <p {...classes.quietStyle}>
          Choose an environment to see what would change there.
        </p>
      ) : diff.isError ? (
        <ErrorState onRetry={() => diff.refetch()} />
      ) : diff.isPending ? (
        <LoadingRows rows={3} />
      ) : diff.data.fromMissing ? (
        <p {...classes.quietStyle}>
          Nothing is published in {here} yet, so there is nothing to copy.
        </p>
      ) : diff.data.identical ? (
        <p {...classes.quietStyle}>
          {target.name} already matches {here}.
        </p>
      ) : (
        <>
          <p {...classes.quietStyle}>
            {diff.data.toMissing
              ? `${target.name} has nothing published. This becomes its version 1.`
              : `${target.name} is on version ${diff.data.toVersion}. These lines would change.`}
          </p>
          <ContentChanges diff={diff.data} />
        </>
      )}

      <ConfirmModal
        isOpen={isConfirming}
        onClose={() => setIsConfirming(false)}
        onConfirm={() => promote.mutate({ targetEnvironmentId: chosen })}
        title={`Promote to ${target?.name}?`}
        message={`Visitors to ${target?.name} see this version straight away. The one it replaces stays in the history.`}
        confirmText="Promote"
      />
    </div>
  );
};
