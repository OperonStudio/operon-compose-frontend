import { useAuth } from "@operonstudio/auth";
import {
  AppShell,
  type AppShellNavGroup,
  type AppShellProps,
  Button,
  consoleNav,
} from "@operonstudio/ui";
import { useQuery } from "@tanstack/react-query";
import { Link, useLocation, useNavigate } from "@tanstack/react-router";
import type { ReactNode } from "react";
import { getPageContentOptions } from "#/common/api/content-api";
import { CONSOLE_URLS, HOMEPAGE_URL } from "#/common/consoles";
import { resolveIcon } from "#/common/icon-map";
import { useQuickLinks } from "#/common/quick-links";
import { useScopeLevels } from "#/modules/workspace/hooks";

interface Crumb {
  label: string;
  to?: string;
}

interface PageProps extends Pick<AppShellProps, "status" | "searchItems"> {
  /** The Compose collection holding this page's button labels, if it has any. */
  copy?: string;
  /** Where this page sits. The last one is its title, as the sidebar has it. */
  crumbs: Crumb[];
  /**
   * What each button in the page's copy does. A button with no handler here is
   * not shown, which is also how a role that cannot use it does not see it.
   */
  handlers?: Record<string, () => void>;
  /** Buttons this page draws itself, before the ones from its copy. */
  actions?: ReactNode;
  /** The pages inside whatever is open, shown above the products. */
  group?: AppShellNavGroup;
  children: ReactNode;
}

/** One Compose screen inside the shell every Operon console shares. */
export const Page = ({
  copy = "",
  crumbs,
  handlers = {},
  actions,
  group,
  children,
  ...shell
}: PageProps) => {
  const { pathname } = useLocation();
  const navigate = useNavigate();
  const { user, logout } = useAuth();
  const { workspace, environment, isLoading } = useScopeLevels();
  const { data } = useQuery(getPageContentOptions(copy));

  const { navGroups, footerItems } = consoleNav({
    current: "compose",
    urls: CONSOLE_URLS,
    pathname,
    link: ({ href, ...props }) => {
      // The router takes what follows the question mark on its own.
      const [to, query] = href.split("?");
      const search = Object.fromEntries(new URLSearchParams(query));
      return (
        <Link
          to={to}
          search={search}
          activeOptions={{ exact: true }}
          {...props}
        />
      );
    },
    pins: useQuickLinks(),
  });

  const copyActions = (data?.page.actions ?? []).filter(
    (action) => handlers[action.id],
  );

  return (
    <AppShell
      {...shell}
      navGroups={
        // Above the products, so a project's collections stay in sight.
        group
          ? [...navGroups.slice(0, -1), group, ...navGroups.slice(-1)]
          : navGroups
      }
      footerItems={footerItems}
      workspace={workspace}
      scope={[environment]}
      isScopeLoading={isLoading}
      crumbs={crumbs.map(({ label, to }) => ({
        label,
        href: to,
        onClick: to
          ? (event: React.MouseEvent) => {
              event.preventDefault();
              navigate({ to });
            }
          : undefined,
      }))}
      actions={
        <>
          {actions}
          {copyActions.map((action) => {
            const Icon = resolveIcon(action.icon);
            return (
              <Button
                key={action.id}
                variant={action.variant}
                size="sm"
                startIcon={<Icon size={16} />}
                onClick={handlers[action.id]}
              >
                {action.label}
              </Button>
            );
          })}
        </>
      }
      user={
        user
          ? { name: user.name || user.email || "Signed in", email: user.email }
          : undefined
      }
      onSignOut={async () => {
        await logout();
        window.location.href = HOMEPAGE_URL;
      }}
    >
      {children}
    </AppShell>
  );
};
