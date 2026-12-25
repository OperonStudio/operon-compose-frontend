import type { ConsoleUrls } from "@operonstudio/ui";

const isProduction = import.meta.env.PROD;

export const HOMEPAGE_URL = isProduction
  ? "https://operonstudio.tech"
  : (import.meta.env.VITE_HOMEPAGE_URL ?? "http://localhost:4001");

/** Compose is this console, so its own links are relative. */
export const CONSOLE_URLS: ConsoleUrls = {
  studio: HOMEPAGE_URL,
  compose: "",
  analytics: isProduction
    ? "https://analytics.operonstudio.tech"
    : (import.meta.env.VITE_ANALYTICS_URL ?? "http://localhost:4003"),
};

/** Where a customer's own site fetches content from. */
export const DELIVERY_BASE_URL =
  import.meta.env.VITE_OPERON_COMPOSE_BACKEND_URL ??
  "https://operon-compose-backend.onrender.com";
