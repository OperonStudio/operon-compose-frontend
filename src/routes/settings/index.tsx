import { createFileRoute, redirect } from "@tanstack/react-router";
import { HOMEPAGE_URL } from "#/common/consoles";

/**
 * Moved to Studio. Invitation emails sent before that link here with a token,
 * which is answered on the Team page.
 */
export const Route = createFileRoute("/settings/")({
  beforeLoad: ({ location }) => {
    const token = new URLSearchParams(location.searchStr).get("token");
    throw redirect({
      href: token
        ? `${HOMEPAGE_URL}/studio/team?token=${encodeURIComponent(token)}`
        : `${HOMEPAGE_URL}/studio/settings`,
    });
  },
});
