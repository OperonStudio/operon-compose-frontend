import { css } from "@morph-css/kit";

export const nameStyle = css({
  display: "flex",
  flexDirection: "column",
  gap: "2px",
  minWidth: 0,
});

export const linkStyle = css({
  color: "var(--operon-color-text)",
  fontWeight: 500,
  textDecoration: "none",
  overflowWrap: "anywhere",
  "&:hover": { textDecoration: "underline" },
});

export const quietLinkStyle = css({
  color: "var(--operon-color-text-muted)",
  textDecoration: "none",
  "&:hover": { color: "var(--operon-color-text)" },
});

export const rowEndStyle = css({
  display: "inline-flex",
  alignItems: "center",
  gap: "4px",
});

export const descriptionStyle = css({
  fontSize: "var(--operon-font-size-sm)",
  color: "var(--operon-color-text-muted)",
});

/** A column whose heading would only repeat its cells, kept for a reader. */
export const hiddenStyle = css({
  display: "inline-block",
  width: "1px",
  height: "1px",
  overflow: "hidden",
  clipPath: "inset(50%)",
});

export const gridStyle = css({
  display: "grid",
  gridTemplateColumns: "repeat(auto-fill, minmax(260px, 1fr))",
  gap: "12px",
});

export const tileStyle = css({
  display: "flex",
  flexDirection: "column",
  gap: "6px",
});

export const tileFootStyle = css({
  display: "flex",
  alignItems: "center",
  justifyContent: "space-between",
  marginTop: "8px",
});
