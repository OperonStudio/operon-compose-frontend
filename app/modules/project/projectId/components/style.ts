import { css } from "@morph-css/kit";

// ── Variants ────────────────────────────────────────────────────────────────

export const editorStyle = css({
  display: "grid",
  gridTemplateColumns: "240px minmax(0, 1fr)",
  minWidth: 0,
  "@media (max-width: 860px)": {
    gridTemplateColumns: "minmax(0, 1fr)",
  },
});

export const variantListStyle = css({
  display: "flex",
  flexDirection: "column",
  alignItems: "flex-start",
  gap: "10px",
  padding: "24px 20px 24px 32px",
  borderRight: "1px solid var(--operon-color-border)",
  "@media (max-width: 860px)": {
    padding: "20px 16px 0",
    borderRight: "none",
  },
});

export const variantCardsStyle = css({
  display: "flex",
  flexDirection: "column",
  gap: "8px",
  width: "100%",
});

export const variantCardStyle = css({ "&&": { flexShrink: 0 } });

export const variantNameStyle = css({
  display: "block",
  fontWeight: 500,
  overflowWrap: "anywhere",
});

export const variantWhenStyle = css({
  display: "block",
  marginTop: "2px",
  fontSize: "var(--operon-font-size-sm)",
  color: "var(--operon-color-text-muted)",
});

export const fieldsStyle = css({
  display: "flex",
  flexDirection: "column",
  gap: "16px",
  minWidth: 0,
  padding: "24px 28px 48px",
  "@media (max-width: 860px)": {
    padding: "20px 16px 32px",
  },
});

export const fieldsHeadStyle = css({
  display: "flex",
  flexWrap: "wrap",
  alignItems: "center",
  justifyContent: "space-between",
  gap: "8px",
});

export const newFieldStyle = css({
  display: "flex",
  flexWrap: "wrap",
  alignItems: "flex-end",
  gap: "8px",
});

export const jsonStyle = css({
  "&&": {
    minHeight: "360px",
    fontFamily: "var(--operon-typography-mono)",
    fontSize: "var(--operon-font-size-sm)",
    lineHeight: 1.6,
  },
});

export const footStyle = css({
  display: "flex",
  flexWrap: "wrap",
  alignItems: "center",
  justifyContent: "space-between",
  gap: "12px",
  paddingTop: "16px",
  borderTop: "1px solid var(--operon-color-border)",
});

export const linkStyle = css({ color: "inherit" });

export const quietStyle = css({
  margin: 0,
  fontSize: "var(--operon-font-size-sm)",
  color: "var(--operon-color-text-muted)",
});

// ── Preview ─────────────────────────────────────────────────────────────────

export const previewStyle = css({
  display: "flex",
  flexDirection: "column",
  gap: "16px",
  minWidth: 0,
  padding: "24px 24px 48px",
  borderLeft: "1px solid var(--operon-color-border)",
  backgroundColor: "var(--operon-color-surface-sunken)",
  "@media (max-width: 1180px)": {
    borderLeft: "none",
    borderTop: "1px solid var(--operon-color-border)",
  },
  "@media (max-width: 860px)": {
    padding: "20px 16px 48px",
  },
});

export const previewCardStyle = css({
  display: "flex",
  flexDirection: "column",
  gap: "10px",
  padding: "18px 20px",
  borderRadius: "var(--operon-radius-lg)",
  backgroundColor: "var(--operon-color-surface)",
  boxShadow: "var(--operon-shadow-sm)",
});

export const previewItemStyle = css({
  display: "flex",
  flexDirection: "column",
  gap: "1px",
  minWidth: 0,
  overflowWrap: "anywhere",
});

export const contentFieldsStyle = css({
  display: "flex",
  flexDirection: "column",
  gap: "10px",
  margin: 0,
});

export const contentValueStyle = css({ margin: 0, whiteSpace: "pre-line" });

export const headingStyle = css({
  margin: 0,
  fontSize: "var(--operon-font-size-md)",
  fontWeight: 600,
});

// ── Versions ────────────────────────────────────────────────────────────────

export const historyStyle = css({
  display: "grid",
  gridTemplateColumns: "300px minmax(0, 1fr)",
  gap: "32px",
  alignItems: "start",
  "@media (max-width: 980px)": {
    gridTemplateColumns: "minmax(0, 1fr)",
    gap: "24px",
  },
});

export const railStyle = css({
  display: "flex",
  flexDirection: "column",
  gap: "8px",
  "@media (max-width: 980px)": {
    maxHeight: "300px",
    overflowY: "auto",
    padding: "2px",
  },
});

export const railCardStyle = css({ "&&": { flexShrink: 0 } });

export const railTopStyle = css({
  display: "flex",
  alignItems: "center",
  justifyContent: "space-between",
  gap: "8px",
  fontWeight: 500,
});

export const detailStyle = css({
  display: "flex",
  flexDirection: "column",
  gap: "20px",
  minWidth: 0,
});

export const detailHeadStyle = css({
  display: "flex",
  flexWrap: "wrap",
  alignItems: "flex-start",
  justifyContent: "space-between",
  gap: "12px",
});

export const promoteStyle = css({
  display: "flex",
  flexDirection: "column",
  gap: "20px",
});

export const promoteHeadStyle = css({
  display: "flex",
  flexWrap: "wrap",
  alignItems: "flex-end",
  justifyContent: "space-between",
  gap: "12px",
});

export const targetStyle = css({ width: "260px", maxWidth: "100%" });
