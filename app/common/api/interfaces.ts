export interface PageAction {
  id: string;
  label: string;
  icon: string;
  variant: "primary" | "secondary";
}

export interface PageSearch {
  enabled: boolean;
  placeholder?: string;
}

export interface PageMeta {
  title: string;
  subtitle?: string;
  icon?: string;
  search?: PageSearch;
  actions?: PageAction[];
}

export interface EmptyState {
  icon?: string;
  title?: string;
  description?: string;
  actionLabel?: string;
}

export interface ModalField {
  name: string;
  label: string;
  type: "text" | "textarea" | "dropdown";
  placeholder?: string;
  required?: boolean;
}

export interface ModalConfig {
  title: string;
  message?: string;
  submitLabel?: string;
  cancelLabel?: string;
  confirmLabel?: string;
  fields?: ModalField[];
  isDestructive?: boolean;
}

export interface PageContent<TContent = Record<string, unknown>> {
  page: PageMeta;
  content: TContent & {
    emptyState?: EmptyState;
    labels?: Record<string, string>;
  };
  modals?: Record<string, ModalConfig>;
}
