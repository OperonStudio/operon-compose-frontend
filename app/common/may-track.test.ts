// @vitest-environment jsdom
import { expect, it } from "vitest";
import { mayTrack } from "./may-track";

it.each([
  ["/projects", ""],
  ["/projects/p1", "?collection=c1"],
  ["/dashboard", ""],
])("counts on %s%s", (path, search) =>
  expect(mayTrack(path, search)).toBe(true));

it.each([
  ["/settings", "?token=abc"],
  ["/settings", ""],
  ["/settings/", "?token=abc"],
  ["/projects/p1/settings", ""],
  ["/dashboard", "?token=abc"],
  ["/", "?a=1&token=abc"],
])("never on %s%s", (path, search) =>
  expect(mayTrack(path, search)).toBe(false));

it("counts nothing after an opt out on our site", () => {
  // biome-ignore lint/suspicious/noDocumentCookie: this is how the site sets it.
  document.cookie = "operon-opt-out=1";
  expect(mayTrack("/projects", "")).toBe(false);
  // biome-ignore lint/suspicious/noDocumentCookie: this is how the site sets it.
  document.cookie = "operon-opt-out=1; max-age=0";
  expect(mayTrack("/projects", "")).toBe(true);
});
