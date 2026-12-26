import { css } from "@morph-css/kit";

export const screenStyle = css({
  display: "flex",
  alignItems: "center",
  justifyContent: "center",
  minHeight: "var(--operon-viewport-height, 100vh)",
  padding: "24px 16px",
  backgroundColor: "var(--operon-color-surface-sunken)",
});

export const formStyle = css({
  display: "flex",
  flexDirection: "column",
  gap: "16px",
  width: "100%",
  maxWidth: "440px",
  padding: "32px",
  borderRadius: "var(--operon-radius-xl)",
  backgroundColor: "var(--operon-color-surface)",
  boxShadow: "var(--operon-shadow-md)",
});

export const titleStyle = css({
  margin: "8px 0 0",
  fontSize: "var(--operon-font-size-2xl)",
  fontWeight: 600,
  letterSpacing: "-0.03em",
  lineHeight: 1.2,
});

export const bodyStyle = css({
  margin: 0,
  color: "var(--operon-color-text-muted)",
  lineHeight: 1.5,
});

export const suggestionsStyle = css({
  display: "flex",
  flexWrap: "wrap",
  gap: "8px",
});
