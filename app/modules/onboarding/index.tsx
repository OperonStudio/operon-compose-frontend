import {
  Button,
  Chip,
  ErrorState,
  Field,
  Input,
  LoadingScreen,
  OperonLockup,
} from "@operonstudio/ui";
import { type FormEvent, type ReactNode, useState } from "react";
import { useOnboarding } from "./hooks";
import * as classes from "./style";

const STEPS = {
  workspace: {
    title: "Name your workspace",
    body: "Everything in Operon lives in a workspace: projects, content, events and the people who can see them.",
    label: "Workspace name",
    initial: "Personal",
    suggestions: ["Personal", "My team", "Playground"],
    submit: "Create workspace",
  },
  environment: {
    title: "Add an environment",
    body: "Environments keep what visitors see apart from what you are still working on. Development is a good first one.",
    label: "Environment name",
    initial: "Development",
    suggestions: ["Development", "Staging", "Production"],
    submit: "Create environment",
  },
} as const;

/**
 * Holds the console back until the signed-in user has a workspace with an
 * environment in it, because every screen needs both to have a URL to call.
 */
export const OnboardingGate = ({ children }: { children: ReactNode }) => {
  const { step, retry, createWorkspace, createEnvironment } = useOnboarding();

  if (step === "ready") return <>{children}</>;
  if (step === "loading") return <LoadingScreen label="Opening Compose" />;
  if (step === "error") return <ErrorState onRetry={retry} />;
  return step === "workspace" ? (
    <NameStep
      key={step}
      step={step}
      isSubmitting={createWorkspace.isPending}
      onSubmit={(name) => createWorkspace.mutate(name)}
    />
  ) : (
    <NameStep
      key={step}
      step={step}
      isSubmitting={createEnvironment.isPending}
      onSubmit={(name) => createEnvironment.mutate({ name })}
    />
  );
};

function NameStep({
  step,
  isSubmitting,
  onSubmit,
}: {
  step: keyof typeof STEPS;
  isSubmitting: boolean;
  onSubmit: (name: string) => void;
}) {
  const copy = STEPS[step];
  const [name, setName] = useState<string>(copy.initial);

  const submit = (event: FormEvent) => {
    event.preventDefault();
    if (name.trim()) onSubmit(name.trim());
  };

  return (
    <main {...classes.screenStyle}>
      <form onSubmit={submit} {...classes.formStyle}>
        <OperonLockup height={22} />
        <h1 {...classes.titleStyle}>{copy.title}</h1>
        <p {...classes.bodyStyle}>{copy.body}</p>
        <Field label={copy.label} htmlFor="onboarding-name" required>
          <Input
            id="onboarding-name"
            value={name}
            onChange={(event) => setName(event.target.value)}
            autoComplete="off"
            autoFocus
          />
        </Field>
        <div {...classes.suggestionsStyle}>
          {copy.suggestions.map((suggestion) => (
            <Chip
              key={suggestion}
              size="sm"
              variant="outline"
              label={suggestion}
              onClick={() => setName(suggestion)}
            />
          ))}
        </div>
        <Button type="submit" disabled={!name.trim()} loading={isSubmitting}>
          {copy.submit}
        </Button>
      </form>
    </main>
  );
}
