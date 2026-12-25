import { Plus, X } from "@operonstudio/icons";
import {
  Button,
  Field,
  Input,
  Modal,
  Radio,
  Select,
  Toggle,
} from "@operonstudio/ui";
import { useQuery } from "@tanstack/react-query";
import { type FormEvent, useState } from "react";
import { getContextsOptions } from "#/modules/context-module/api";
import { DEFAULT_VARIANT } from "#/modules/project/projectId/content-api";
import * as classes from "./style";
import type { Condition, Decision, OperatorType, OutcomeType } from "./types";

const OPERATORS: { value: OperatorType; label: string }[] = [
  { value: "=", label: "is" },
  { value: "!=", label: "is not" },
  { value: "contains", label: "contains" },
  { value: ">", label: "is more than" },
  { value: "<", label: "is less than" },
  { value: ">=", label: "is at least" },
  { value: "<=", label: "is at most" },
];

interface RuleFormProps {
  /** Null starts a new rule. */
  rule: Decision | null;
  nextPriority: number;
  /** Empty for a project rule, which has no variants to choose between. */
  variantKeys: string[];
  isSaving: boolean;
  onClose: () => void;
  onSave: (rule: Partial<Decision>) => void;
}

// Rows are editable and have no id of their own, so each carries one: an index
// would hand the input state of a removed row to the row below it.
let nextRow = 0;
const toRow = (condition: Condition) => ({ id: nextRow++, condition });

/** Everything about one rule on one screen, read top to bottom as a sentence. */
export const RuleForm = ({
  rule,
  nextPriority,
  variantKeys,
  isSaving,
  onClose,
  onSave,
}: RuleFormProps) => {
  const { data: variables = [] } = useQuery(getContextsOptions());
  const [label, setLabel] = useState(rule?.label ?? "");
  const [description, setDescription] = useState(rule?.description ?? "");
  const [priority, setPriority] = useState(rule?.priority ?? nextPriority);
  const [enabled, setEnabled] = useState(rule?.enabled ?? true);
  const [outcome, setOutcome] = useState<OutcomeType>(
    rule?.outcome === "hidden" ? "hidden" : "visible",
  );
  const [variant, setVariant] = useState(rule?.variant || DEFAULT_VARIANT);
  const [rows, setRows] = useState(() =>
    (
      rule?.conditions ?? [{ attribute: "", operator: "=" as const, value: "" }]
    ).map(toRow),
  );

  const change = (id: number, patch: Partial<Condition>) =>
    setRows(
      rows.map((row) =>
        row.id === id
          ? { ...row, condition: { ...row.condition, ...patch } }
          : row,
      ),
    );

  const conditions = rows.map((row) => row.condition);
  const isComplete =
    label.trim() !== "" &&
    conditions.length > 0 &&
    conditions.every((c) => c.attribute && String(c.value) !== "");

  const submit = (event: FormEvent) => {
    event.preventDefault();
    if (!isComplete) return;
    onSave({
      id: rule?.id,
      label: label.trim(),
      description: description.trim() || undefined,
      priority,
      enabled,
      outcome,
      variant: outcome === "visible" ? variant : "",
      conditions,
    });
  };

  // A rule may name a variable that has since been deleted. It stays visible
  // here, or opening the rule would quietly change what it matches.
  const names = new Set([
    ...variables.map((v) => v.name),
    ...conditions.map((c) => c.attribute).filter(Boolean),
  ]);
  const variants = new Set([
    DEFAULT_VARIANT,
    ...variantKeys,
    ...(rule?.variant ? [rule.variant] : []),
  ]);

  return (
    <Modal
      isOpen
      onClose={onClose}
      title={rule ? "Edit rule" : "Add rule"}
      size="lg"
      footer={
        <>
          <Button variant="outline" onClick={onClose}>
            Cancel
          </Button>
          <Button
            type="submit"
            form="rule-form"
            disabled={!isComplete}
            loading={isSaving}
          >
            Save rule
          </Button>
        </>
      }
    >
      <form id="rule-form" onSubmit={submit} {...classes.formStyle}>
        <div {...classes.formTopStyle}>
          <Field label="Name" htmlFor="rule-label" required>
            <Input
              id="rule-label"
              value={label}
              onChange={(event) => setLabel(event.target.value)}
              placeholder="Spanish visitors"
              autoFocus
            />
          </Field>
          <Field label="Order" htmlFor="rule-priority">
            <Input
              id="rule-priority"
              type="number"
              min={1}
              value={priority}
              onChange={(event) => setPriority(Number(event.target.value))}
            />
          </Field>
        </div>

        <fieldset {...classes.groupStyle}>
          <legend {...classes.legendStyle}>When all of these are true</legend>
          {variables.length === 0 && (
            <p {...classes.mutedStyle}>
              There are no context variables yet. Add one under Context, such as
              country or plan, then rules can use it.
            </p>
          )}
          {rows.map(({ id, condition }, index) => (
            <div key={id} {...classes.conditionStyle}>
              <div {...classes.wideStyle}>
                <Select
                  aria-label={`Condition ${index + 1}, variable`}
                  value={condition.attribute}
                  onChange={(event) =>
                    change(id, { attribute: event.target.value })
                  }
                  options={[
                    { value: "", label: "Choose a variable" },
                    ...[...names].map((name) => ({ value: name, label: name })),
                  ]}
                />
              </div>
              <div {...classes.wideStyle}>
                <Select
                  aria-label={`Condition ${index + 1}, comparison`}
                  value={condition.operator}
                  onChange={(event) =>
                    change(id, { operator: event.target.value as OperatorType })
                  }
                  options={OPERATORS}
                />
              </div>
              <Input
                aria-label={`Condition ${index + 1}, value`}
                value={String(condition.value)}
                onChange={(event) => change(id, { value: event.target.value })}
                placeholder="ES"
              />
              <Button
                variant="ghost"
                iconOnly
                aria-label={`Remove condition ${index + 1}`}
                onClick={() => setRows(rows.filter((row) => row.id !== id))}
              >
                <X size={16} />
              </Button>
            </div>
          ))}
          <div>
            <Button
              variant="outline"
              size="sm"
              startIcon={<Plus size={14} />}
              onClick={() =>
                setRows([
                  ...rows,
                  toRow({ attribute: "", operator: "=", value: "" }),
                ])
              }
            >
              Add condition
            </Button>
          </div>
        </fieldset>

        <fieldset {...classes.groupStyle}>
          <legend {...classes.legendStyle}>Then</legend>
          <Radio
            name="outcome"
            value="visible"
            label="Show content"
            checked={outcome === "visible"}
            onChange={() => setOutcome("visible")}
          />
          {outcome === "visible" && variantKeys.length > 0 && (
            <Field label="Variant" htmlFor="rule-variant">
              <Select
                id="rule-variant"
                value={variant}
                onChange={(event) => setVariant(event.target.value)}
                options={[...variants].map((key) => ({
                  value: key,
                  label: key,
                }))}
              />
            </Field>
          )}
          <Radio
            name="outcome"
            value="hidden"
            label="Show nothing"
            checked={outcome === "hidden"}
            onChange={() => setOutcome("hidden")}
          />
        </fieldset>

        <Field label="Note" htmlFor="rule-description">
          <Input
            id="rule-description"
            value={description}
            onChange={(event) => setDescription(event.target.value)}
            placeholder="Why this rule exists"
          />
        </Field>

        <div {...classes.toggleStyle}>
          <Toggle
            id="rule-enabled"
            size="sm"
            checked={enabled}
            onChange={setEnabled}
          />
          <label htmlFor="rule-enabled">Rule is on</label>
        </div>
      </form>
    </Modal>
  );
};
