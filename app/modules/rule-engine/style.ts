import { css } from "@morph-css/kit";

export const columnsStyle = css({
  flex: 1,
  display: "grid",
  gridTemplateColumns: "240px minmax(0, 1fr)",
  "@media (max-width: 860px)": {
    gridTemplateColumns: "minmax(0, 1fr)",
    gridTemplateRows: "auto 1fr",
  },
});

export const listStyle = css({
  display: "flex",
  flexDirection: "column",
  gap: "2px",
  padding: "20px 12px",
  borderRight: "1px solid var(--operon-color-border)",
  "@media (max-width: 860px)": {
    maxHeight: "260px",
    overflowY: "auto",
    borderRight: "none",
    borderBottom: "1px solid var(--operon-color-border)",
  },
});

export const nestedStyle = css({
  display: "flex",
  flexDirection: "column",
  gap: "2px",
  margin: "2px 0 6px 12px",
});

export const itemStyle = css({
  display: "block",
  padding: "7px 10px",
  borderRadius: "var(--operon-radius-sm)",
  overflowWrap: "anywhere",
  color: "var(--operon-color-text)",
  textDecoration: "none",
  "&:hover": { backgroundColor: "var(--operon-color-surface-sunken)" },
  "&[aria-current=page]": {
    backgroundColor: "var(--operon-color-primary-light)",
    fontWeight: 500,
  },
});

export const noneStyle = css({
  padding: "7px 10px",
  fontSize: "var(--operon-font-size-sm)",
  color: "var(--operon-color-text-muted)",
});
