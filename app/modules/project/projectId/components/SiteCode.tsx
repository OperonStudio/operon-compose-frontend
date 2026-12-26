import { CopyBlock } from "@operonstudio/ui";
import { Link } from "@tanstack/react-router";
import type { Decision } from "#/modules/project/projectId/content-api";
import * as classes from "./style";

interface SiteCodeProps {
  /** The delivery address of the collection. */
  address: string;
  environment: string;
  rules: Decision[];
}

/** The request a site makes for this collection, ready to paste. */
export const SiteCode = ({ address, environment, rules }: SiteCodeProps) => {
  // A visitor one of the rules is about, so the example gets an answer worth
  // looking at.
  const visitor = rules
    .find((rule) => rule.enabled && rule.conditions.length > 0)
    ?.conditions.find((condition) => condition.operator === "=");
  const query = visitor
    ? `?${new URLSearchParams({ [visitor.attribute]: String(visitor.value) })}`
    : "";

  const code = `const response = await fetch(
  "${address}${query}",
  { headers: { "x-operon-key": "YOUR_KEY" } },
);
if (!response.ok) throw new Error(\`Operon answered \${response.status}\`);
const content = await response.json();`;

  return (
    <div {...classes.promoteStyle}>
      <p {...classes.quietStyle}>
        Replace YOUR_KEY with a key for {environment} from{" "}
        <Link to="/api-keys" {...classes.linkStyle}>
          API keys
        </Link>
        . The key decides which environment answers, and it is safe to ship in
        your site.
      </p>
      <CopyBlock value={code} label="Code for your site" />
      <p {...classes.quietStyle}>
        {visitor ? (
          <>
            <code>{visitor.attribute}</code> tells your rules who is looking.
            Send each visitor&apos;s own value.
          </>
        ) : (
          <>
            When a rule depends on the visitor, add what it needs to the
            address, such as <code>?country=ES</code>.
          </>
        )}{" "}
        Keep your own words in the page for when Operon does not answer.
      </p>
    </div>
  );
};
