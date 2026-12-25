import { cx } from "@morph-css/kit";
import { conditionInWords, valueInWords } from "#/common/words";
import type { DecisionTrace, Simulation } from "../api";
import * as classes from "./style";

/** Why this visitor sees what they see, one line per rule. */
export const RuleTrace = ({ result }: { result: Simulation }) => (
  <ul {...classes.traceStyle}>
    {result.decisions.map((decision) => {
      const applied = result.decisions.findIndex((d) => d.applied);
      const isAfter =
        applied !== -1 && result.decisions.indexOf(decision) > applied;
      return (
        <li key={decision.id} {...classes.traceRowStyle}>
          <span
            className={cx(
              classes.dotStyle.className,
              decision.applied && classes.dotOnStyle.className,
            )}
          />
          <span {...classes.traceTextStyle}>
            <span {...classes.traceNameStyle}>{decision.label}</span>
            {decision.conditions.map((condition) => (
              <span
                key={`${condition.attribute}-${condition.operator}`}
                {...classes.traceWhyStyle}
              >
                {conditionInWords(
                  condition.attribute,
                  condition.operator,
                  condition.expected,
                )}
                {condition.present
                  ? `. This visitor: ${valueInWords(condition.actual)}`
                  : ". Not known for this visitor"}
              </span>
            ))}
          </span>
          <span {...classes.traceVerdictStyle}>
            {verdict(decision, isAfter)}
          </span>
        </li>
      );
    })}
    <li {...classes.traceRowStyle}>
      <span
        className={cx(
          classes.dotStyle.className,
          !result.decisions.some((d) => d.applied) &&
            classes.dotOnStyle.className,
        )}
      />
      <span {...classes.traceTextStyle}>
        <span {...classes.traceNameStyle}>Everyone else</span>
      </span>
      <span {...classes.traceVerdictStyle}>
        {result.decisions.some((d) => d.applied) ? "Not needed" : "Matched"}
      </span>
    </li>
  </ul>
);

function verdict(decision: DecisionTrace, isAfter: boolean): string {
  if (decision.applied) return "Matched";
  if (decision.skipped) {
    return decision.skipped[0].toUpperCase() + decision.skipped.slice(1);
  }
  if (isAfter) {
    return decision.matched ? "Too late" : "No";
  }
  return "No";
}
