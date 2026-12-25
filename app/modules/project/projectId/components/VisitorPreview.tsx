import {
  EmptyState,
  ErrorState,
  Field,
  LoadingRows,
  Select,
} from "@operonstudio/ui";
import { useQuery } from "@tanstack/react-query";
import { useState } from "react";
import { getSimulationOptions } from "#/modules/flow/api";
import { RuleTrace } from "#/modules/flow/components/RuleTrace";
import type { Decision } from "../content-api";
import { ContentFields } from "./ContentFields";
import * as classes from "./style";

interface VisitorPreviewProps {
  projectId: string;
  collectionId: string;
  version: number;
  rules: Decision[];
}

const SHOWN_FIELDS = 6;

/** What one kind of visitor receives from the version that is live. */
export const VisitorPreview = ({
  projectId,
  collectionId,
  version,
  rules,
}: VisitorPreviewProps) => {
  const [ruleId, setRuleId] = useState("");
  const rule = rules.find((r) => r.id === ruleId);
  const simulation = useQuery(
    getSimulationOptions(
      projectId,
      collectionId,
      version,
      rule ? visitorFor(rule) : {},
    ),
  );

  return (
    <aside {...classes.previewStyle} aria-label="Preview">
      {version === 0 ? (
        <EmptyState
          title="Nothing to preview"
          description="Publish a version to see what visitors get."
        />
      ) : (
        <>
          <Field label="See it as" htmlFor="preview-visitor">
            <Select
              id="preview-visitor"
              value={ruleId}
              onChange={(event) => setRuleId(event.target.value)}
              options={[
                { value: "", label: "Any visitor" },
                ...rules.map((r) => ({ value: r.id, label: r.label })),
              ]}
            />
          </Field>
          {simulation.isError ? (
            <ErrorState onRetry={() => simulation.refetch()} />
          ) : simulation.isPending ? (
            <LoadingRows rows={2} height={96} />
          ) : (
            <>
              <div {...classes.previewCardStyle}>
                <ContentFields
                  data={simulation.data.data}
                  limit={SHOWN_FIELDS}
                />
              </div>
              <h2 {...classes.headingStyle}>Why they see this</h2>
              <RuleTrace result={simulation.data} />
            </>
          )}
        </>
      )}
    </aside>
  );
};

/** A visitor who meets every condition of a rule. */
function visitorFor(rule: Decision): Record<string, string> {
  const visitor: Record<string, string> = {};
  for (const { attribute, operator, value } of rule.conditions) {
    if (operator === "!=") visitor[attribute] = other(value);
    else if (operator === ">") visitor[attribute] = String(Number(value) + 1);
    else if (operator === "<") visitor[attribute] = String(Number(value) - 1);
    else visitor[attribute] = String(value);
  }
  return visitor;
}

/** Any value but this one, that still reads as the same type. */
function other(value: Decision["conditions"][number]["value"]): string {
  if (String(value) === "true") return "false";
  if (String(value) === "false") return "true";
  if (value !== "" && !Number.isNaN(Number(value))) return String(+value + 1);
  return `not ${value}`;
}
