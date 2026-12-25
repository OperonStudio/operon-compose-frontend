import {
  Button,
  EmptyState,
  ErrorState,
  Field,
  Input,
  LoadingRows,
  PageBody,
  Panel,
  Select,
} from "@operonstudio/ui";
import { useQuery } from "@tanstack/react-query";
import { type FormEvent, useState } from "react";
import { getPageContentOptions } from "#/common/api/content-api";
import { useActiveScope } from "#/common/use-active-scope";
import { Page } from "#/components/page";
import {
  type ContextVariable,
  getContextsOptions,
} from "#/modules/context-module/api";
import { getProjectsOptions } from "#/modules/project/api";
import {
  getCollectionOptions,
  getCollectionsOptions,
} from "#/modules/project/projectId/api";
import { getSimulationOptions, type Simulation } from "./api";
import { RuleTrace } from "./components/RuleTrace";
import * as classes from "./style";

const EXAMPLE: Record<string, string> = {
  number: "10",
  boolean: "true",
  date: "2026-01-01T00:00:00Z",
};

/** Ask what one visitor would receive, and which rule decided it. */
export const FlowPage = () => {
  useActiveScope();
  const { data: copy } = useQuery(getPageContentOptions("flow"));
  const projects = useQuery(getProjectsOptions());
  const variables = useQuery(getContextsOptions());
  const [projectChoice, setProjectChoice] = useState("");
  const [collectionChoice, setCollectionChoice] = useState("");
  const [values, setValues] = useState<Record<string, string>>({});
  const [visitor, setVisitor] = useState<Record<string, string>>({});

  // A choice from the last workspace is not in this one, so it falls back.
  const project =
    projects.data?.find((p) => p.id === projectChoice) ?? projects.data?.[0];
  const projectId = project?.id ?? "";
  const collections = useQuery(getCollectionsOptions(projectId));
  const collection =
    collections.data?.find((c) => c.id === collectionChoice) ??
    collections.data?.[0];
  const collectionId = collection?.id ?? "";

  const view = useQuery(getCollectionOptions(projectId, collectionId));
  const version = view.data?.version ?? 0;
  const simulation = useQuery(
    getSimulationOptions(projectId, collectionId, version, visitor),
  );

  const failed = [projects, collections, view, simulation].find(
    (query) => query.isError,
  );

  const submit = (event: FormEvent) => {
    event.preventDefault();
    // An empty box means the visitor did not send that value at all.
    setVisitor(
      Object.fromEntries(Object.entries(values).filter(([, value]) => value)),
    );
  };

  const result = () => {
    if (failed) return <ErrorState onRetry={() => failed.refetch()} />;
    if (collections.data?.length === 0 || (view.data && version === 0)) {
      return (
        <EmptyState
          title="Nothing is published here"
          description="Publish a collection in this environment, then ask what a visitor would get."
        />
      );
    }
    return simulation.data ? (
      <Result result={simulation.data} />
    ) : (
      <LoadingRows rows={3} height={72} />
    );
  };

  return (
    <Page copy="flow" crumbs={[{ label: "Simulator" }]}>
      <PageBody intro={copy?.page.subtitle}>
        {projects.data?.length === 0 ? (
          <EmptyState
            title="No projects yet"
            description="Create a project and publish some content to try it as a visitor."
          />
        ) : (
          <div {...classes.columnsStyle}>
            <Panel title="Visitor">
              <form onSubmit={submit} {...classes.formStyle}>
                <Field label="Project" htmlFor="simulator-project">
                  <Select
                    id="simulator-project"
                    value={projectId}
                    onChange={(event) => setProjectChoice(event.target.value)}
                    options={(projects.data ?? []).map((p) => ({
                      value: p.id ?? "",
                      label: p.name,
                    }))}
                  />
                </Field>
                <Field label="Collection" htmlFor="simulator-collection">
                  <Select
                    id="simulator-collection"
                    value={collectionId}
                    disabled={!collection}
                    onChange={(event) =>
                      setCollectionChoice(event.target.value)
                    }
                    options={
                      collections.data?.length
                        ? collections.data.map((c) => ({
                            value: c.id ?? "",
                            label: c.name,
                          }))
                        : [{ value: "", label: "No collections" }]
                    }
                  />
                </Field>
                {variables.data?.map((variable) => (
                  <VariableInput
                    key={variable.id}
                    variable={variable}
                    value={values[variable.name] ?? ""}
                    onChange={(value) =>
                      setValues({ ...values, [variable.name]: value })
                    }
                  />
                ))}
                {variables.data?.length === 0 && (
                  <p {...classes.quietStyle}>
                    Add context variables, such as country or plan, to describe
                    a visitor.
                  </p>
                )}
                <Button
                  type="submit"
                  disabled={!collection}
                  loading={simulation.isFetching}
                >
                  See what they get
                </Button>
              </form>
            </Panel>
            <div {...classes.resultStyle} aria-live="polite">
              {result()}
            </div>
          </div>
        )}
      </PageBody>
    </Page>
  );
};

function VariableInput({
  variable,
  value,
  onChange,
}: {
  variable: ContextVariable;
  value: string;
  onChange: (value: string) => void;
}) {
  const id = `visitor-${variable.id}`;
  return (
    <Field label={variable.name} htmlFor={id}>
      <Input
        id={id}
        value={value}
        placeholder={EXAMPLE[variable.type] ?? "Not sent"}
        onChange={(event) => onChange(event.target.value)}
      />
    </Field>
  );
}

function Result({ result }: { result: Simulation }) {
  const applied = result.decisions.find((decision) => decision.applied);
  return (
    <>
      <Panel title="What they get">
        <p {...classes.answerStyle}>
          {result.outcome === "hidden"
            ? `Nothing. "${applied?.label}" hides this content.`
            : applied
              ? `The ${result.variant} variant of version ${result.version}, because "${applied.label}" matched.`
              : `The default variant of version ${result.version}. No rule matched.`}
        </p>
        {result.fellBack && (
          <p {...classes.warningStyle}>
            That rule names a variant that no longer exists, so the default is
            served. Edit the rule or add the variant back.
          </p>
        )}
        <pre {...classes.payloadStyle}>
          {JSON.stringify(result.data, null, 2)}
        </pre>
      </Panel>
      <Panel title="Why they see this">
        <RuleTrace result={result} />
      </Panel>
    </>
  );
}
