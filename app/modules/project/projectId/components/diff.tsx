import { changeLines, Diff, type DiffLine } from "@operonstudio/ui";
import type { Diff as ContentDiff } from "../content-api";

/** What a set of content changes looks like, one block per variant. */
export const ContentChanges = ({ diff }: { diff: ContentDiff }) => (
  <div>
    {diff.variants.map((variant) => (
      <Diff
        key={variant.key}
        title={`Variant: ${variant.key}`}
        meta={KIND[variant.kind]}
        lines={changeLines(variant.changes)}
      />
    ))}
    {diff.rulesChanged && (
      <Diff title="Rules" meta="Changed" lines={RULES_CHANGED} />
    )}
  </div>
);

const KIND = { added: "New", removed: "Removed", modified: "Changed" } as const;

const RULES_CHANGED: DiffLine[] = [
  { kind: "same", text: "The rules differ too. Open Rules to compare them." },
];
