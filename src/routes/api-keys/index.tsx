import { createFileRoute, redirect } from "@tanstack/react-router";
import { HOMEPAGE_URL } from "#/common/consoles";

/** Moved to Studio. Old links and bookmarks still arrive here. */
export const Route = createFileRoute("/api-keys/")({
  beforeLoad: () => {
    throw redirect({ href: `${HOMEPAGE_URL}/studio/keys` });
  },
});
