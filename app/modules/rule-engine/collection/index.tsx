import { Plus } from "@operonstudio/icons";
import {
  Badge,
  Button,
  ConfirmModal,
  DataTable,
  EmptyState,
  ErrorState,
  errorText,
  LoadingRows,
  toast,
} from "@operonstudio/ui";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useState } from "react";
import { activeScope, queryKeys } from "#/common/api/query-keys";
import { useActiveScope } from "#/common/use-active-scope";
import { conditionInWords } from "#/common/words";
import { getCollectionOptions } from "#/modules/project/projectId/api";
import { useCan } from "#/modules/workspace/hooks";
import {
  createProjectRuleOptions,
  createRuleOptions,
  deleteProjectRuleOptions,
  deleteRuleOptions,
  getDecisionsOptions,
  updateProjectRuleOptions,
  updateRuleOptions,
} from "./api";
import { RuleForm } from "./rule-form";
import * as classes from "./style";
import type { Condition, Decision } from "./types";

interface RulesPanelProps {
  projectId: string;
  /** Null for the rules that apply to every collection in the project. */
  collectionId: string | null;
}

/** The rules of one collection, or of a whole project, in the order they run. */
export const RulesPanel = ({ projectId, collectionId }: RulesPanelProps) => {
  useActiveScope();
  const can = useCan();
  const queryClient = useQueryClient();
  const rules = useQuery(getDecisionsOptions(projectId, collectionId));
  const collection = useQuery(
    getCollectionOptions(projectId, collectionId ?? ""),
  );
  const [editing, setEditing] = useState<Decision | "new" | null>(null);
  const [deleting, setDeleting] = useState<Decision | null>(null);

  // A rule change writes a new version, so content and history move with it.
  const onSettled = () => {
    const { workspaceId, environmentId } = activeScope();
    queryClient.invalidateQueries({
      queryKey: queryKeys.project(workspaceId, environmentId, projectId),
    });
  };
  const onSaved = () => {
    setEditing(null);
    toast.success("Rule saved");
  };
  const onError = (err: Error) =>
    toast.error(errorText(err, "The rule was not saved. Try again."));

  const create = useMutation({
    ...(collectionId ? createRuleOptions : createProjectRuleOptions),
    onSuccess: onSaved,
    onError,
    onSettled,
  });
  const update = useMutation({
    ...(collectionId ? updateRuleOptions : updateProjectRuleOptions),
    onSuccess: onSaved,
    onError,
    onSettled,
  });
  const remove = useMutation({
    ...(collectionId ? deleteRuleOptions : deleteProjectRuleOptions),
    onSuccess: () => toast.success("Rule deleted"),
    onError: () => toast.error("The rule was not deleted. Try again."),
    onSettled,
  });

  const target = { projectId, collectionId: collectionId ?? projectId };
  const save = (rule: Partial<Decision>) =>
    rule.id
      ? update.mutate({ ...target, ruleId: rule.id, rule })
      : create.mutate({ ...target, rule });

  if (rules.isError) {
    return (
      <ErrorState
        title="The rules did not load"
        onRetry={() => rules.refetch()}
      />
    );
  }
  if (rules.isPending) return <LoadingRows />;

  const rows = [...rules.data].sort((a, b) => a.priority - b.priority);
  const addRule = can("editor") && (
    <Button
      variant={rows.length > 0 ? "outline" : "primary"}
      startIcon={<Plus size={14} />}
      onClick={() => setEditing("new")}
    >
      Add rule
    </Button>
  );

  return (
    <div {...classes.panelStyle}>
      {rows.length === 0 ? (
        <EmptyState
          title="No rules yet"
          description={
            collectionId
              ? "Everyone sees the default variant. Add a rule to show some visitors another one."
              : "Add a rule here to apply it to every collection in this project."
          }
          action={addRule}
        />
      ) : (
        <>
          <div {...classes.headStyle}>
            <p {...classes.introStyle}>
              The first rule that matches a visitor wins.
              {collectionId && " Everyone else sees the default variant."}
            </p>
            {addRule}
          </div>
          <DataTable
            label="Rules"
            rows={rows}
            rowKey={(rule) => rule.id}
            columns={[
              {
                key: "order",
                header: "Order",
                width: "64px",
                cell: (rule) => rule.priority,
              },
              {
                key: "rule",
                header: "Rule",
                cell: (rule) => (
                  <div {...classes.nameStyle}>
                    <span {...classes.labelStyle}>{rule.label}</span>
                    {rule.description && (
                      <span {...classes.mutedStyle}>{rule.description}</span>
                    )}
                  </div>
                ),
              },
              {
                key: "when",
                header: "When",
                cell: (rule) => (
                  <span>{describeConditions(rule.conditions)}</span>
                ),
              },
              {
                key: "then",
                header: "Then",
                cell: (rule) =>
                  !rule.enabled ? (
                    <Badge color="neutral">Off</Badge>
                  ) : rule.outcome === "visible" ? (
                    `Show ${rule.variant || "default"}`
                  ) : (
                    "Show nothing"
                  ),
              },
              ...(can("editor")
                ? [
                    {
                      key: "actions",
                      header: "",
                      align: "right" as const,
                      width: "140px",
                      cell: (rule: Decision) => (
                        <span {...classes.rowActionsStyle}>
                          <Button
                            variant="ghost"
                            size="sm"
                            aria-label={`Edit ${rule.label}`}
                            onClick={() => setEditing(rule)}
                          >
                            Edit
                          </Button>
                          <Button
                            variant="ghost"
                            size="sm"
                            aria-label={`Delete ${rule.label}`}
                            onClick={() => setDeleting(rule)}
                          >
                            Delete
                          </Button>
                        </span>
                      ),
                    },
                  ]
                : []),
            ]}
          />
        </>
      )}

      {editing && (
        <RuleForm
          rule={editing === "new" ? null : editing}
          nextPriority={(rows[rows.length - 1]?.priority ?? 0) + 1}
          variantKeys={
            collection.data?.variants?.map((variant) => variant.key) ?? []
          }
          isSaving={create.isPending || update.isPending}
          onClose={() => setEditing(null)}
          onSave={save}
        />
      )}
      <ConfirmModal
        isOpen={deleting !== null}
        onClose={() => setDeleting(null)}
        onConfirm={() =>
          deleting && remove.mutate({ ...target, ruleId: deleting.id })
        }
        title={`Delete "${deleting?.label}"?`}
        message="Visitors it matched fall through to the next rule, straight away."
        confirmText="Delete rule"
        isDestructive
      />
    </div>
  );
};

/** A rule with nothing to match is never applied, so it must not read as "always". */
const describeConditions = (conditions: Condition[]) =>
  conditions.length === 0
    ? "No conditions, so it never applies"
    : conditions
        .map((c) => conditionInWords(c.attribute, c.operator, c.value))
        .join(" and ");
