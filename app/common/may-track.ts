/**
 * Whether the SDK may run at this address. Never on settings. The link in an
 * older invitation email is `/settings?token=…`, which goes on to Studio.
 */
export const mayTrack = (pathname: string, search: string) =>
  !pathname.split("/").includes("settings") &&
  !new URLSearchParams(search).has("token") &&
  !hasOptedOut();

/** Set by the button on operonstudio.tech/privacy, for all our addresses. */
const hasOptedOut = () =>
  typeof document !== "undefined" &&
  document.cookie.split("; ").includes("operon-opt-out=1");

/**
 * Said to the SDK as well, which hears of a new address before the console has
 * stopped it.
 */
export const UNCOUNTED_PAGES = ["/settings/**", "/projects/*/settings/**"];

/** A project's and a collection's id are sent as ":id". */
export const MASKED_PATHS = ["/projects/*/**", "/rule-engine/*/**"];
