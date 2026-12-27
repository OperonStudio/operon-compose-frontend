import path from "node:path";
import { morphcss } from "@morph-css/kit/vite";
import babel from "@rolldown/plugin-babel";
import { devtools } from "@tanstack/devtools-vite";

import { tanstackStart } from "@tanstack/react-start/plugin/vite";
import viteReact, { reactCompilerPreset } from "@vitejs/plugin-react";
import { nitro } from "nitro/vite";
import { defineConfig, loadEnv } from "vite";
import viteCompression from "vite-plugin-compression";

const repoRoot = path.resolve("..");

/**
 * Resolves a backend origin from the first environment variable that is set.
 *
 * Every name is accepted because the two frontends grew different ones for the
 * same two services, and a fallback is always supplied: concatenating an unset
 * variable produces a proxy target of `undefined/api/...`, which fails at
 * request time with a 502 rather than at startup.
 */
function backendOrigin(
  env: Record<string, string>,
  fallback: string,
  ...names: string[]
): string {
  for (const name of names) {
    const value = env[name]?.trim();
    if (value) return value.replace(/\/+$/, "");
  }
  return fallback;
}

/**
 * Where each service lives when no environment variable names it.
 *
 * A production build that falls back to localhost is simply wrong: the Nitro
 * server proxies to that target from inside the Vercel function, where nothing
 * is listening on 8081, so every platform call fails and the console answers
 * its own front page with a 500. The `vercel.json` rewrites cover requests that
 * arrive from a browser, but not the ones the server makes while rendering.
 */
const PRODUCTION_ORIGINS = {
  platform: "https://operon-homepage-backend.onrender.com",
  compose: "https://operon-compose-backend.onrender.com",
  analytics: "https://operon-analytics-backend.onrender.com",
};

const LOCAL_ORIGINS = {
  platform: "http://localhost:8081",
  compose: "http://localhost:8080",
  analytics: "http://localhost:8083",
};

/**
 * The delivery key for this console's project.
 *
 * Vercel holds the three consoles' keys in one shared variable group, under a
 * name per console, because a single `VITE_OPERON_KEY` there would point all
 * of them at the same project. Those names do not begin with `VITE_`, so Vite
 * will not expose them to client code on their own — reading
 * `import.meta.env.COMPOSE_VITE_OPERON_KEY` in the app would be undefined.
 *
 * Resolving it here and defining `VITE_OPERON_KEY` below keeps that detail in
 * one place: the app goes on reading the name it always read, and a laptop
 * with a plain `VITE_OPERON_KEY` in .env still works.
 */
function deliveryKey(env: Record<string, string>): string {
  return (env.COMPOSE_VITE_OPERON_KEY ?? env.VITE_OPERON_KEY ?? "").trim();
}

const config = defineConfig(({ mode }) => {
  // loadEnv, not process.env: Vite does not put .env files on process.env, so
  // reading it there meant the values in .env were silently ignored and the
  // localhost fallbacks were always what got used.
  const env = loadEnv(mode, process.cwd(), "");
  const origins = mode === "production" ? PRODUCTION_ORIGINS : LOCAL_ORIGINS;
  const operonKey = deliveryKey(env);

  // Auth and the shared platform — workspaces, environments, projects, members
  // and API keys — are both served by operon-homepage-backend. Compose used to
  // own those records; it reads them now and writes none of them, so a
  // workspace is one record rather than whichever service got there first.
  const platformBackend = backendOrigin(
    env,
    origins.platform,
    "VITE_OPERON_PLATFORM_API_URL",
    "VITE_OPERON_AUTH_API_URL",
    "OPERON_HOMEPAGE_BACKEND_URL",
  );

  const composeBackend = backendOrigin(
    env,
    origins.compose,
    "VITE_OPERON_COMPOSE_BACKEND_URL",
    "OPERON_COMPOSE_BACKEND_URL",
  );

  const analyticsBackend = backendOrigin(
    env,
    origins.analytics,
    "VITE_OPERON_ANALYTICS_BACKEND_URL",
    "OPERON_ANALYTICS_BACKEND_URL",
  );

  return {
    define: {
      // A build-time constant, so a change needs a redeploy, not a restart.
      "import.meta.env.VITE_OPERON_KEY": JSON.stringify(operonKey),
    },
    resolve: { tsconfigPaths: true },
    server: {
      fs: {
        allow: [repoRoot],
      },
    },
    plugins: [
      devtools(),
      morphcss(),
      tanstackStart(),
      nitro({
        routeRules: {
          // Order matters: the first two are more specific than the catch-all
          // below them, which is what keeps a platform call from being sent to
          // the Compose service.
          "/api/auth/**": {
            proxy: `${platformBackend}/api/auth/**`,
          },
          "/platform/api/**": {
            proxy: `${platformBackend}/api/**`,
          },
          "/api/**": {
            proxy: `${composeBackend}/api/**`,
          },
          // The SDK talks to Operon through our own address. No cookies go along.
          "/operon/api/sdk/**": {
            proxy: {
              to: `${analyticsBackend}/api/sdk/**`,
              filterHeaders: ["cookie"],
            },
          },
          "/operon/api/content/**": {
            proxy: {
              to: `${composeBackend}/api/content/**`,
              filterHeaders: ["cookie"],
            },
          },
        },
      }),
      viteReact(),
      babel({ presets: [reactCompilerPreset()] }),
      viteCompression({ algorithm: "brotliCompress" }),
      viteCompression({ algorithm: "gzip" }),
    ],
  };
});

export default config;
