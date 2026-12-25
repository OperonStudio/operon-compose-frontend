import { css } from "@morph-css/kit";

export const panelStyle = css({
  display: "flex",
  flexDirection: "column",
  gap: "16px",
  minWidth: 0,
});

export const headStyle = css({
  display: "flex",
  flexWrap: "wrap",
  alignItems: "center",
  justifyContent: "space-between",
  gap: "12px",
});

export const introStyle = css({
  margin: 0,
  color: "var(--operon-color-text-muted)",
});

export const nameStyle = css({
  display: "flex",
  flexDirection: "column",
  gap: "2px",
  minWidth: "140px",
});

export const labelStyle = css({ fontWeight: 500 });

export const mutedStyle = css({
  margin: 0,
  fontSize: "var(--operon-font-size-sm)",
  color: "var(--operon-color-text-muted)",
});

export const codeStyle = css({
  fontFamily: "var(--operon-typography-mono)",
  fontSize: "var(--operon-font-size-sm)",
});

export const rowActionsStyle = css({ display: "inline-flex", gap: "2px" });

export const formStyle = css({
  display: "flex",
  flexDirection: "column",
  gap: "20px",
});

export const formTopStyle = css({
  display: "grid",
  gridTemplateColumns: "minmax(0, 1fr) 96px",
  gap: "12px",
});

export const groupStyle = css({
  display: "flex",
  flexDirection: "column",
  gap: "12px",
  margin: 0,
  padding: "16px 0 0",
  border: "none",
  borderTop: "1px solid var(--operon-color-border)",
  minWidth: 0,
});

/** Floated so it lays out as a heading instead of sitting on the rule. */
export const legendStyle = css({
  float: "left",
  padding: 0,
  fontWeight: 600,
});

export const conditionStyle = css({
  display: "grid",
  gridTemplateColumns: "minmax(0, 1.2fr) minmax(0, 1fr) minmax(0, 1fr) auto",
  gap: "8px",
  "@media (max-width: 600px)": {
    gridTemplateColumns: "minmax(0, 1fr) auto",
  },
});

/** On a phone the variable and the comparison each take a full row. */
export const wideStyle = css({
  minWidth: 0,
  "@media (max-width: 600px)": { gridColumn: "1 / -1" },
});

export const toggleStyle = css({
  display: "flex",
  alignItems: "center",
  gap: "10px",
});
