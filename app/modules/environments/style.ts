import { css } from "@morph-css/kit";
import {
  DESKTOP_QUERY,
  PAGE_PADDING,
  PAGE_PADDING_MOBILE,
} from "#/common/layout";

export const pageContainerStyle = css({
  padding: PAGE_PADDING_MOBILE,
  boxSizing: "border-box",
  [DESKTOP_QUERY]: { padding: PAGE_PADDING },
  maxWidth: "1280px",
  margin: "0 auto",
  width: "100%",
  display: "flex",
  flexDirection: "column",
  gap: "32px",
  "@media (max-width: 768px)": {
    padding: "20px 16px 40px",
    gap: "20px",
  },
});

export const gridStyle = css({
  display: "grid",
  gridTemplateColumns: "repeat(auto-fill, minmax(280px, 1fr))",
  gap: "16px",
});

/**
 * The card is a fixed-height column so a row of them lines up: name at the
 * top, id at the bottom, and the description taking whatever is left. Cards
 * that sized to their text left the actions on a different line in every
 * column, which is what made the grid read as unfinished.
 */
export const environmentCardBodyStyle = css({
  display: "flex",
  flexDirection: "column",
  gap: "10px",
  minHeight: "150px",
});

export const environmentHeadStyle = css({
  display: "flex",
  alignItems: "center",
  justifyContent: "space-between",
  gap: "10px",
});

export const environmentNameStyle = css({
  fontSize: "16px",
  fontWeight: 700,
  color: "var(--operon-color-text-strong)",
  fontFamily: "var(--operon-typography-heading)",
  overflow: "hidden",
  textOverflow: "ellipsis",
  whiteSpace: "nowrap",
});

export const environmentDescriptionStyle = css({
  fontSize: "13px",
  lineHeight: 1.5,
  color: "var(--operon-color-text-muted)",
  flex: 1,
});

/** Said plainly rather than left blank: an empty card reads as a broken one. */
export const environmentNoDescriptionStyle = css({
  fontSize: "13px",
  fontStyle: "italic",
  color: "var(--operon-color-text-subtle)",
  flex: 1,
});

export const environmentIdRowStyle = css({
  display: "flex",
  alignItems: "center",
  gap: "6px",
  minWidth: 0,
});

export const environmentIdStyle = css({
  fontFamily: "var(--operon-typography-mono)",
  fontSize: "11px",
  color: "var(--operon-color-text-subtle)",
  overflow: "hidden",
  textOverflow: "ellipsis",
  whiteSpace: "nowrap",
});

export const environmentActionsStyle = css({
  display: "flex",
  gap: "4px",
  alignItems: "center",
  justifyContent: "space-between",
  marginTop: "2px",
  paddingTop: "10px",
  borderTop: "1px solid var(--operon-color-border-subtle)",
});

export const emptyStateStyle = css({
  display: "flex",
  flexDirection: "column",
  alignItems: "center",
  justifyContent: "center",
  minHeight: "60vh",
  gap: "16px",
  textAlign: "center",
  padding: "40px",
});

export const emptyIconStyle = css({
  width: "64px",
  height: "64px",
  borderRadius: "var(--operon-radius-full)",
  backgroundColor: "var(--operon-color-surface-sunken)",
  color: "var(--operon-color-text-muted)",
  display: "flex",
  alignItems: "center",
  justifyContent: "center",
});

export const emptyTitleStyle = css({
  fontSize: "20px",
  fontWeight: 700,
  color: "var(--operon-color-text-strong)",
  marginBottom: "6px",
});

export const emptyBodyStyle = css({
  fontSize: "14px",
  color: "var(--operon-color-text-muted)",
  maxWidth: "420px",
  lineHeight: 1.6,
});
