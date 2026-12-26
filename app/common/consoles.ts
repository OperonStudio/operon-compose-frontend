import { consoleUrls } from "@operonstudio/ui";

/** Compose is this console, so its own links are relative. */
export const CONSOLE_URLS = consoleUrls(
  "compose",
  import.meta.env.PROD,
  import.meta.env,
);

export const HOMEPAGE_URL = CONSOLE_URLS.studio;

/** The package a customer installs. */
export const SDK_PACKAGE = "@operon-studio/sdk";

/** Where the SDK reads content from unless it is told otherwise. */
export const SDK_CONTENT_URL = "https://operon-compose-backend.onrender.com";

/** Where a customer's own site fetches content from. */
export const DELIVERY_BASE_URL =
  import.meta.env.VITE_OPERON_COMPOSE_BACKEND_URL ?? SDK_CONTENT_URL;

/** The address a site fetches one collection from, by name. */
export const deliveryAddress = (project: string, collection: string) =>
  `${DELIVERY_BASE_URL}/api/content/${encodeURIComponent(project)}/${encodeURIComponent(collection)}`;
