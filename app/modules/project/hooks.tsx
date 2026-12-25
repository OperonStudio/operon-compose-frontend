import {
  type AppShellNavGroup,
  distinctNames,
  PinButton,
} from "@operonstudio/ui";
import { useQuery } from "@tanstack/react-query";
import { Link, useLocation } from "@tanstack/react-router";
import { useQuickLinks } from "#/common/quick-links";
import { useActiveScope } from "#/common/use-active-scope";
import { getProjectOptions, getProjectsOptions } from "./api";
import { getCollectionsOptions } from "./projectId/api";

/** One project with its collections, and the sidebar group that lists them. */
export function useProject(projectId: string) {
  useActiveScope();
  const { pathname } = useLocation();
  const pins = useQuickLinks();
  const project = useQuery(getProjectOptions(projectId));
  const collections = useQuery(getCollectionsOptions(projectId));

  const projects = useQuery(getProjectsOptions());
  const name =
    distinctNames(projects.data ?? [])[projectId] ??
    project.data?.name ??
    "Project";

  const group = (activeCollectionId?: string): AppShellNavGroup => ({
    key: "project",
    title: name,
    tone: "raised",
    items: [
      ...(collections.data ?? []).map((collection) => ({
        key: collection.id ?? collection.name,
        label: collection.name,
        href: `/projects/${projectId}?collection=${collection.id}`,
        isActive: collection.id === activeCollectionId,
        action: (
          <PinButton
            pins={pins}
            target={{
              product: "compose",
              path: `/projects/${projectId}?collection=${collection.id}`,
              label: collection.name,
              projectId,
            }}
          />
        ),
        render: ({
          className,
          children,
          onClick,
        }: Parameters<
          NonNullable<AppShellNavGroup["items"][number]["render"]>
        >[0]) => (
          <Link
            to="/projects/$projectId"
            params={{ projectId }}
            search={{ collection: collection.id }}
            className={className}
            onClick={onClick}
            aria-current={
              collection.id === activeCollectionId ? "page" : undefined
            }
          >
            {children}
          </Link>
        ),
      })),
      {
        key: "settings",
        label: "Project settings",
        href: `/projects/${projectId}/settings`,
        isActive: pathname.endsWith("/settings"),
        render: ({ href, ...props }) => <Link to={href} {...props} />,
      },
    ],
  });

  return { project, name, collections, group };
}
