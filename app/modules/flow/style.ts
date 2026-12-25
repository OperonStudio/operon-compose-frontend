import { css } from "@morph-css/kit";

export const columnsStyle = css({
  display: "grid",
  gridTemplateColumns: "320px minmax(0, 1fr)",
  gap: "20px",
  alignItems: "start",
  "@media (max-width: 980px)": {
    gridTemplateColumns: "minmax(0, 1fr)",
  },
});

export const formStyle = css({
  display: "flex",
  flexDirection: "column",
  gap: "14px",
  paddingBottom: "10px",
});

export const resultStyle = css({
  display: "flex",
  flexDirection: "column",
  gap: "20px",
  minWidth: 0,
});

export const quietStyle = css({
  margin: 0,
  color: "var(--operon-color-text-muted)",
});

export const answerStyle = css({ margin: "0 0 12px", lineHeight: 1.5 });

export const warningStyle = css({
  margin: "0 0 12px",
  padding: "10px 12px",
  borderRadius: "var(--operon-radius-sm)",
  backgroundColor: "var(--operon-color-warning-ghost)",
  color: "var(--operon-color-warning)",
});

export const contentStyle = css({ paddingBottom: "10px" });

export const payloadStyle = css({
  margin: "0 0 10px",
  padding: "14px",
  maxHeight: "360px",
  overflow: "auto",
  borderRadius: "var(--operon-radius-md)",
  backgroundColor: "var(--operon-color-surface-sunken)",
  fontFamily: "var(--operon-typography-mono)",
  fontSize: "var(--operon-font-size-sm)",
  lineHeight: 1.55,
});
