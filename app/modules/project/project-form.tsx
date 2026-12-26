import { Button, Field, Input, Modal, Textarea } from "@operonstudio/ui";
import { type FormEvent, useEffect, useState } from "react";
import type { ModalConfig } from "#/common/api/interfaces";

interface ProjectFormProps {
  isOpen: boolean;
  onClose: () => void;
  isSaving: boolean;
  copy?: ModalConfig;
  onSubmit: (project: { name: string; description: string }) => void;
}

/** The dialog that creates a project. */
export const ProjectForm = ({
  isOpen,
  onClose,
  isSaving,
  copy,
  onSubmit,
}: ProjectFormProps) => {
  const [name, setName] = useState("");
  const [description, setDescription] = useState("");

  useEffect(() => {
    if (!isOpen) return;
    setName("");
    setDescription("");
  }, [isOpen]);

  const submit = (event: FormEvent) => {
    event.preventDefault();
    if (name.trim()) onSubmit({ name: name.trim(), description });
  };

  const label = (field: string, fallback: string) =>
    copy?.fields?.find((f) => f.name === field)?.label ?? fallback;

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title={copy?.title ?? "Create project"}
      size="sm"
      footer={
        <>
          <Button variant="outline" onClick={onClose}>
            {copy?.cancelLabel ?? "Cancel"}
          </Button>
          <Button
            type="submit"
            form="project-form"
            disabled={!name.trim()}
            loading={isSaving}
          >
            {copy?.submitLabel ?? "Create"}
          </Button>
        </>
      }
    >
      <form
        id="project-form"
        onSubmit={submit}
        style={{ display: "grid", gap: 16 }}
      >
        <Field
          label={label("name", "Project name")}
          htmlFor="project-name"
          required
        >
          <Input
            id="project-name"
            value={name}
            onChange={(event) => setName(event.target.value)}
            autoFocus
          />
        </Field>
        <Field
          label={label("description", "Description")}
          htmlFor="project-description"
        >
          <Textarea
            id="project-description"
            rows={3}
            value={description}
            onChange={(event) => setDescription(event.target.value)}
          />
        </Field>
      </form>
    </Modal>
  );
};
