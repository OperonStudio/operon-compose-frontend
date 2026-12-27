/**
 * Whether the SDK may run at this address. An event carries the address, and
 * the link in an invitation email is `/settings?token=…`, which `/` passes on.
 */
export const mayTrack = (pathname: string, search: string) =>
  !/^\/settings(\/|$)/.test(pathname) &&
  !new URLSearchParams(search).has("token");
