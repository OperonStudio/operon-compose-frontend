import { css } from "@morph-css/kit";

export const tilesStyle = css({
  display: "grid",
  gridTemplateColumns: "repeat(4, minmax(0, 1fr))",
  gap: "12px",
  "@media (max-width: 860px)": {
    gridTemplateColumns: "repeat(2, minmax(0, 1fr))",
  },
});

export const chartStyle = css({ padding: "12px 0 10px" });

export const guideStyle = css({
  display: "flex",
  flexDirection: "column",
  gap: "12px",
  paddingBottom: "10px",
});

export const guideTextStyle = css({
  margin: 0,
  color: "var(--operon-color-text-muted)",
});

export const snippetStyle = css({
  display: "flex",
  alignItems: "flex-start",
  gap: "8px",
  padding: "10px 8px 10px 14px",
  borderRadius: "var(--operon-radius-md)",
  backgroundColor: "var(--operon-color-surface-sunken)",
});

export const codeStyle = css({
  flex: 1,
  minWidth: 0,
  margin: 0,
  padding: "6px 0",
  overflowX: "auto",
  fontFamily: "var(--operon-typography-mono)",
  fontSize: "var(--operon-font-size-sm)",
  lineHeight: 1.5,
});
