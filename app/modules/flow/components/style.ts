import { css } from "@morph-css/kit";

export const traceStyle = css({
  display: "flex",
  flexDirection: "column",
  margin: 0,
  padding: 0,
  listStyle: "none",
});

export const traceRowStyle = css({
  display: "flex",
  alignItems: "flex-start",
  gap: "10px",
  padding: "10px 0",
  borderTop: "1px solid var(--operon-color-border)",
  "&:first-child": { borderTop: "none" },
});

export const dotStyle = css({
  flexShrink: 0,
  width: "8px",
  height: "8px",
  marginTop: "6px",
  borderRadius: "var(--operon-radius-full)",
  backgroundColor: "var(--operon-color-control)",
});

export const dotOnStyle = css({
  "&&": { backgroundColor: "var(--operon-color-success)" },
});

export const traceTextStyle = css({
  flex: 1,
  minWidth: 0,
  overflowWrap: "anywhere",
});

export const traceNameStyle = css({ display: "block" });

export const traceWhyStyle = css({
  display: "block",
  fontFamily: "var(--operon-typography-mono)",
  fontSize: "var(--operon-font-size-xs)",
  color: "var(--operon-color-text-muted)",
});

export const traceVerdictStyle = css({
  flexShrink: 0,
  fontSize: "var(--operon-font-size-sm)",
  color: "var(--operon-color-text-muted)",
});
