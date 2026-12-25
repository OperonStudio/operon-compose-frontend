/** `isPremiumUser`, `is_premium_user` and `is-premium-user` as "Is premium user". */
export function inWords(name: string): string {
  const words = name
    .replace(/([a-z0-9])([A-Z])/g, "$1 $2")
    .replace(/[_\-\s]+/g, " ")
    .trim();
  // An abbreviation such as URL keeps its capitals.
  const plain = words.replace(/\b[A-Z][a-z]/g, (start) => start.toLowerCase());
  return plain.charAt(0).toUpperCase() + plain.slice(1);
}

export const OPERATOR_WORDS = {
  "=": "is",
  "!=": "is not",
  contains: "contains",
  ">": "is more than",
  ">=": "is at least",
  "<": "is less than",
  "<=": "is at most",
} as const;

export function valueInWords(value: unknown): string {
  const text = String(value);
  if (text === "true") return "yes";
  return text === "false" ? "no" : text;
}

/** One condition of a rule, as "Country is ES". */
export const conditionInWords = (
  attribute: string,
  operator: string,
  value: unknown,
) =>
  `${inWords(attribute)} ${OPERATOR_WORDS[operator as keyof typeof OPERATOR_WORDS] ?? operator} ${valueInWords(value)}`;
