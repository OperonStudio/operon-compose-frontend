import { Plus, Trash2 } from "@operonstudio/icons";
import {
  Button,
  Card,
  Checkbox,
  Field,
  Input,
  PromptModal,
  SegmentedControl,
  Select,
  Textarea,
  toast,
} from "@operonstudio/ui";
import { type FormEvent, useState } from "react";
import {
  DEFAULT_VARIANT,
  type Decision,
  type Variant,
} from "#/modules/project/projectId/content-api";
import {
  type ContentField,
  type FieldValue,
  fieldName,
  listFields,
  setField,
} from "./fields";
import * as classes from "./style";

interface ContentEditorProps {
  variants: Variant[];
  rules: Decision[];
  /** 0 means nothing has been published in this environment yet. */
  version: number;
  canEdit: boolean;
  isSaving: boolean;
  onSave: (variants: Variant[]) => void;
}

const VIEWS = [
  { value: "fields", label: "Fields" },
  { value: "json", label: "JSON" },
] as const;

const toText = (variant?: Variant) =>
  JSON.stringify(variant?.data ?? {}, null, 2);

/**
 * Edits the payloads a rule can choose between.
 *
 * Mounted once per published version, so a publish or a restore starts the
 * drafts again from what is live.
 */
export const ContentEditor = ({
  variants,
  rules,
  version,
  canEdit,
  isSaving,
  onSave,
}: ContentEditorProps) => {
  const [drafts, setDrafts] = useState(variants);
  const [activeKey, setActiveKey] = useState(variants[0]?.key ?? "");
  const active = drafts.find((v) => v.key === activeKey) ?? drafts[0];
  const fields = listFields(active?.data);

  const [view, setView] = useState<"fields" | "json">("fields");
  const [text, setText] = useState(() => toText(active));
  const [isAdding, setIsAdding] = useState(false);

  /** The drafts with the JSON box applied, or null when it does not parse. */
  const commit = (): Variant[] | null => {
    if (view === "fields") return drafts;
    try {
      const data = JSON.parse(text);
      if (data === null || typeof data !== "object" || Array.isArray(data)) {
        throw new Error("not an object");
      }
      return drafts.map((v) => (v.key === active.key ? { ...v, data } : v));
    } catch {
      toast.error(`The JSON in "${active.key}" is not a valid object`);
      return null;
    }
  };

  const open = (next: Variant[], key: string, nextView = view) => {
    setDrafts(next);
    setActiveKey(key);
    setView(nextView);
    setText(toText(next.find((v) => v.key === key)));
  };

  const change = (field: ContentField, value: FieldValue) =>
    setDrafts(
      drafts.map((v) =>
        v.key === active.key
          ? { ...v, data: setField(v.data, field.path, value) }
          : v,
      ),
    );

  const addField = (name: string, value: FieldValue) => {
    if (Object.hasOwn(active.data, name)) {
      toast.error(`There is already a field called "${name}"`);
      return false;
    }
    change({ path: [name], value }, value);
    return true;
  };

  const addVariant = (name: string) => {
    const key = name.trim();
    if (drafts.some((v) => v.key === key)) {
      toast.error(`There is already a variant called "${key}"`);
      return;
    }
    const committed = commit();
    if (!committed) return;
    // A copy of the default to edit down, not an empty object that would
    // silently serve nothing.
    const base = committed.find((v) => v.key === DEFAULT_VARIANT)?.data ?? {};
    open([...committed, { key, data: structuredClone(base) }], key);
  };

  const isUnchanged =
    JSON.stringify(drafts) === JSON.stringify(variants) &&
    (view === "fields" || text === toText(active));

  return (
    <div {...classes.editorStyle}>
      <div {...classes.variantListStyle}>
        <div {...classes.variantCardsStyle}>
          {drafts.map((variant) => (
            <Card
              key={variant.key}
              padding="sm"
              shadow={variant.key === active.key ? "none" : "sm"}
              selected={variant.key === active.key}
              aria-pressed={variant.key === active.key}
              className={classes.variantCardStyle.className}
              onClick={() => {
                const committed = commit();
                if (committed) open(committed, variant.key);
              }}
            >
              <span {...classes.variantNameStyle}>{variant.key}</span>
              <span {...classes.variantWhenStyle}>
                {describeVariant(variant.key, rules)}
              </span>
            </Card>
          ))}
        </div>
        {canEdit && (
          <Button
            variant="ghost"
            size="sm"
            startIcon={<Plus size={14} />}
            onClick={() => setIsAdding(true)}
          >
            Add variant
          </Button>
        )}
      </div>

      <div {...classes.fieldsStyle}>
        <div {...classes.fieldsHeadStyle}>
          <SegmentedControl
            label="Edit as"
            options={[...VIEWS]}
            value={view}
            onChange={(next) => {
              const committed = commit();
              if (committed) open(committed, active.key, next);
            }}
          />
          {canEdit && active.key !== DEFAULT_VARIANT && (
            <Button
              variant="ghost"
              size="sm"
              startIcon={<Trash2 size={14} />}
              onClick={() =>
                open(
                  drafts.filter((v) => v.key !== active.key),
                  DEFAULT_VARIANT,
                )
              }
            >
              Remove variant
            </Button>
          )}
        </div>

        {view === "json" ? (
          <Textarea
            aria-label={`${active.key} as JSON`}
            value={text}
            readOnly={!canEdit}
            onChange={(event) => setText(event.target.value)}
            spellCheck={false}
            className={classes.jsonStyle.className}
          />
        ) : (
          <>
            {fields.length === 0 && (
              <p {...classes.quietStyle}>
                This variant is empty.
                {canEdit && " Add its first field, such as a title."}
              </p>
            )}
            {fields.map((field) => (
              <FieldInput
                key={fieldName(field.path)}
                field={field}
                disabled={!canEdit}
                onChange={(value) => change(field, value)}
              />
            ))}
            {canEdit && <NewField onAdd={addField} />}
          </>
        )}

        {canEdit && (
          <div {...classes.footStyle}>
            <span {...classes.quietStyle}>
              {version === 0
                ? "Not published here yet"
                : `Based on version ${version}`}
            </span>
            <Button
              disabled={isUnchanged && version > 0}
              loading={isSaving}
              onClick={() => {
                const committed = commit();
                if (committed) onSave(committed);
              }}
            >
              Publish
            </Button>
          </div>
        )}
      </div>

      <PromptModal
        isOpen={isAdding}
        onClose={() => setIsAdding(false)}
        onSubmit={addVariant}
        title="Add a variant"
        message="Name it after who sees it, such as a country or a plan. A rule decides when it shows."
        placeholder="spanish"
        submitText="Add"
      />
    </div>
  );
};

const FIELD_TYPES = [
  { value: "text", label: "Text" },
  { value: "number", label: "Number" },
  { value: "yesno", label: "Yes or no" },
];
const EMPTY_VALUES: Record<string, FieldValue> = {
  text: "",
  number: 0,
  yesno: false,
};

function NewField({
  onAdd,
}: {
  onAdd: (name: string, value: FieldValue) => boolean;
}) {
  const [name, setName] = useState("");
  const [type, setType] = useState("text");

  const submit = (event: FormEvent) => {
    event.preventDefault();
    if (onAdd(name.trim(), EMPTY_VALUES[type])) setName("");
  };

  return (
    <form onSubmit={submit} {...classes.newFieldStyle}>
      <Field label="New field" htmlFor="new-field-name">
        <Input
          id="new-field-name"
          value={name}
          placeholder="title"
          autoComplete="off"
          onChange={(event) => setName(event.target.value)}
        />
      </Field>
      <Field label="Type" htmlFor="new-field-type">
        <Select
          id="new-field-type"
          value={type}
          options={FIELD_TYPES}
          onChange={(event) => setType(event.target.value)}
        />
      </Field>
      <Button
        type="submit"
        variant="outline"
        startIcon={<Plus size={14} />}
        disabled={!name.trim()}
      >
        Add field
      </Button>
    </form>
  );
}

function FieldInput({
  field,
  disabled,
  onChange,
}: {
  field: ContentField;
  disabled: boolean;
  onChange: (value: FieldValue) => void;
}) {
  const name = fieldName(field.path);
  const id = `field-${name}`;
  const { value } = field;

  if (typeof value === "boolean") {
    return (
      <Checkbox
        label={name}
        checked={value}
        disabled={disabled}
        onChange={(event) => onChange(event.target.checked)}
      />
    );
  }
  return (
    <Field label={name} htmlFor={id}>
      {typeof value === "string" && value.length > 70 ? (
        <Textarea
          id={id}
          rows={3}
          value={value}
          readOnly={disabled}
          onChange={(event) => onChange(event.target.value)}
        />
      ) : (
        <Input
          id={id}
          type={typeof value === "number" ? "number" : "text"}
          value={value ?? ""}
          readOnly={disabled}
          onChange={(event) =>
            onChange(
              typeof value === "number"
                ? event.target.valueAsNumber || 0
                : event.target.value,
            )
          }
        />
      )}
    </Field>
  );
}

/** Who sees a variant, in the words of the rules that pick it. */
function describeVariant(key: string, rules: Decision[]): string {
  if (key === DEFAULT_VARIANT) return "Everyone else";
  const names = rules
    .filter((rule) => rule.outcome === "visible" && rule.variant === key)
    .map((rule) => rule.label);
  return names.length > 0 ? names.join(", ") : "No rule shows this yet";
}
