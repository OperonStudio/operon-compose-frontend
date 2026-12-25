import { css } from "@morph-css/kit";

export const prefixStyle = css({
  fontFamily: "var(--operon-typography-mono)",
  fontSize: "var(--operon-font-size-sm)",
});

export const noneStyle = css({ color: "var(--operon-color-text-muted)" });

export const revealStyle = css({
  display: "flex",
  flexDirection: "column",
  gap: "14px",
});
