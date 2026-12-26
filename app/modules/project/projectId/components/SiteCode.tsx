import { CopyBlock } from "@operonstudio/ui";
import { Link } from "@tanstack/react-router";
import {
  DELIVERY_BASE_URL,
  deliveryAddress,
  SDK_CONTENT_URL,
  SDK_PACKAGE,
} from "#/common/consoles";
import type { Decision } from "#/modules/project/projectId/content-api";
import * as classes from "./style";

interface SiteCodeProps {
  project: string;
  collection: string;
  environment: string;
  rules: Decision[];
}

/** How a site shows this collection, ready to paste. */
export const SiteCode = ({
  project,
  collection,
  environment,
  rules,
}: SiteCodeProps) => {
  // A visitor one of the rules is about, so the example gets an answer worth
  // looking at.
  const visitor = rules
    .find((rule) => rule.enabled && rule.conditions.length > 0)
    ?.conditions.find((condition) => condition.operator === "=");
  const query = visitor
    ? `?${new URLSearchParams({ [visitor.attribute]: String(visitor.value) })}`
    : "";
  const values = visitor
    ? `, { ${JSON.stringify(visitor.attribute)}: ${JSON.stringify(String(visitor.value))} }`
    : "";
  const contentUrl =
    DELIVERY_BASE_URL === SDK_CONTENT_URL
      ? ""
      : `\n  contentUrl: "${DELIVERY_BASE_URL}",`;

  const sdkCode = `import { getContent, init } from "${SDK_PACKAGE}";

init({
  uniqueId: "data-operon-id",
  apiKey: "YOUR_KEY",
  project: ${JSON.stringify(project)},${contentUrl}
});

// The words you ship, for a first visit while Operon does not answer.
const fallback = {};
const content = await getContent(${JSON.stringify(collection)}${values}).catch(() => fallback);`;

  const fetchCode = `const response = await fetch(
  "${deliveryAddress(project, collection)}${query}",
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
      <CopyBlock value={`npm install ${SDK_PACKAGE}`} label="Install" />
      <CopyBlock value={sdkCode} label="Code for your site" />
      <p {...classes.quietStyle}>
        {visitor ? (
          <>
            <code>{visitor.attribute}</code> tells your rules who is looking.
            Send each visitor&apos;s own value.
          </>
        ) : (
          <>
            When a rule depends on the visitor, add what it needs after the
            name, such as <code>{'{ country: "ES" }'}</code>.
          </>
        )}{" "}
        Keep your own words in the page for when Operon does not answer. If your
        site already calls <code>init</code> for Analytics, add{" "}
        <code>project</code> to that call instead of a second one.
      </p>
      <p {...classes.quietStyle}>
        Without the package, a plain request gives the same content.
      </p>
      <CopyBlock value={fetchCode} label="Plain request" />
    </div>
  );
};
