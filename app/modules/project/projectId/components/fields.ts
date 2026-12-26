import { inWords } from "#/common/words";

export type FieldValue = string | number | boolean | null;

export interface ContentField {
  path: (string | number)[];
  value: FieldValue;
}

/** Every single value inside a payload, with the way to reach it. */
export function listFields(
  data: unknown,
  path: ContentField["path"] = [],
): ContentField[] {
  if (Array.isArray(data)) {
    return data.flatMap((item, index) => listFields(item, [...path, index]));
  }
  if (data !== null && typeof data === "object") {
    return Object.entries(data).flatMap(([key, item]) =>
      listFields(item, [...path, key]),
    );
  }
  if (path.length === 0 || data === undefined) return [];
  return [{ path, value: data as FieldValue }];
}

/** `actions[0].label`, the way a person would write it. */
export const fieldName = (path: ContentField["path"]) =>
  path.reduce<string>(
    (name, part) =>
      typeof part === "number"
        ? `${name}[${part}]`
        : name
          ? `${name}.${part}`
          : part,
    "",
  );

/** `actions[0].label` as "Actions 1, label", for reading rather than editing. */
export function fieldLabel(path: ContentField["path"]): string {
  const label = path
    .map((part) =>
      typeof part === "number"
        ? ` ${part + 1}`
        : `, ${inWords(part).toLowerCase()}`,
    )
    .join("")
    .replace(/^(, | )/, "");
  return label.charAt(0).toUpperCase() + label.slice(1);
}

export function setField(
  data: Record<string, unknown>,
  path: ContentField["path"],
  value: FieldValue,
): Record<string, unknown> {
  const next = structuredClone(data);
  // biome-ignore lint/suspicious/noExplicitAny: the shape is the customer's.
  let holder: any = next;
  for (const part of path.slice(0, -1)) holder = holder[part];
  holder[path[path.length - 1]] = value;
  return next;
}
