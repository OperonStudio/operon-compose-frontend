import type { PageContent } from "./api/interfaces";

export const ProjectDetailsPage: PageContent = {
  page: {
    title: "Collections",
    subtitle: "Content served by this project's delivery API",
    actions: [
      {
        id: "add-new-collection",
        label: "Add Collection",
        icon: "Plus",
        variant: "primary",
      },
    ],
  },
  content: {},
};

export const DashboardPage: PageContent = {
  page: {
    title: "Usage",
    subtitle: "What this workspace holds, and how much it has served.",
  },
  content: {},
};

export const ProjectsPage: PageContent = {
  page: {
    title: "Projects",
    subtitle: "Manage your Operon projects",
    actions: [
      {
        id: "create_project",
        label: "Create Project",
        icon: "Plus",
        variant: "primary",
      },
    ],
  },
  content: {
    emptyState: {
      icon: "FolderGit2",
      title: "No projects found",
      description: "Get started by creating your first project.",
      actionLabel: "Create Project",
    },
  },
  modals: {
    createProject: {
      title: "Create Project",
      submitLabel: "Create",
      cancelLabel: "Cancel",
      fields: [
        { name: "name", label: "Project Name", type: "text", required: true },
        { name: "description", label: "Description", type: "textarea" },
      ],
    },
  },
};

export const ContextModulePage: PageContent = {
  page: {
    title: "Context Variables",
    subtitle: "Define global context variables for your rules",
    actions: [
      {
        id: "create_context",
        label: "Add Variable",
        icon: "Plus",
        variant: "primary",
      },
    ],
  },
  content: {
    emptyState: {
      icon: "Braces",
      title: "No context variables",
      description: "Create context variables to use in your rule conditions.",
      actionLabel: "Add Variable",
    },
  },
};

export const RuleEnginePage: PageContent = {
  page: {
    title: "Rule Engine",
    subtitle: "Configure business rules and logic",
  },
  content: {
    emptyState: {
      icon: "GitBranch",
      title: "No rules defined",
      description: "Create rules to dynamically control your content delivery.",
    },
  },
};

export const FlowPage: PageContent = {
  page: {
    title: "Routing Flow",
    subtitle: "Visualize your content delivery rules",
  },
  content: {
    emptyState: {
      icon: "Workflow",
      title: "No Selection Made",
      description:
        "Select a project and collection from the dropdowns above to visualize its routing flow.",
    },
  },
};
