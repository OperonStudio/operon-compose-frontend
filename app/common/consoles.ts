import { consoleUrls } from "@operonstudio/ui";

/** Compose is this console, so its own links are relative. */
export const CONSOLE_URLS = consoleUrls(
  "compose",
  import.meta.env.PROD,
  import.meta.env,
);

export const HOMEPAGE_URL = CONSOLE_URLS.studio;

/** Where a customer's own site fetches content from. */
export const DELIVERY_BASE_URL =
  import.meta.env.VITE_OPERON_COMPOSE_BACKEND_URL ??
  "https://operon-compose-backend.onrender.com";

/** The address a site fetches one collection from, by name. */
export const deliveryAddress = (project: string, collection: string) =>
  `${DELIVERY_BASE_URL}/api/content/${encodeURIComponent(project)}/${encodeURIComponent(collection)}`;
