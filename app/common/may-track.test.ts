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
  ["/dashboard", "?token=abc"],
  ["/", "?a=1&token=abc"],
])("never on %s%s", (path, search) =>
  expect(mayTrack(path, search)).toBe(false));
