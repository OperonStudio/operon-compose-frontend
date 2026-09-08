import { css } from "@morph-css/kit";

/**
 * Laid out with media queries rather than a `usePhone()` JavaScript breakpoint.
 *
 * The hook reported false during server rendering and on the first client
 * paint, so a phone was served the desktop layout and then reflowed. CSS gets
 * it right on the first frame, and the breakpoint sits at 768px rather than the
 * 1024px the hook used, which was treating small laptops as phones.
 */
export const cardRowStyle = css({
  display: "flex",
  alignItems: "flex-start",
  gap: "8px",
  "@media (min-width: 769px)": {
    alignItems: "center",
    gap: "16px",
  },
});

/** The grid form: a fixed-height column so a row of cards lines up. */
export const cardTileStyle = css({
  display: "flex",
  flexDirection: "column",
  gap: "10px",
  minHeight: "150px",
});

export const linkStyle = css({
  flex: 1,
  minWidth: 0,
  display: "flex",
  flexDirection: "column",
  gap: "10px",
  textDecoration: "none",
  color: "inherit",
  "@media (min-width: 769px)": {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    gap: "16px",
  },
});

export const tileLinkStyle = css({
  display: "flex",
  flexDirection: "column",
  gap: "4px",
  flex: 1,
  minWidth: 0,
  textDecoration: "none",
  color: "inherit",
});

export const textGroupStyle = css({
  display: "flex",
  flexDirection: "column",
  gap: "2px",
  minWidth: 0,
});

export const titleStyle = css({
  fontSize: "15px",
  fontWeight: 600,
  color: "var(--operon-color-text-strong)",
  margin: 0,
  overflow: "hidden",
  textOverflow: "ellipsis",
  whiteSpace: "nowrap",
  "@media (min-width: 769px)": {
    fontSize: "16px",
  },
});

export const descriptionStyle = css({
  fontSize: "13px",
  color: "var(--operon-color-text-muted)",
  margin: 0,
  overflow: "hidden",
  textOverflow: "ellipsis",
  whiteSpace: "nowrap",
});

/** The grid form has the room to wrap, and a card with a blank half reads as broken. */
export const tileDescriptionStyle = css({
  fontSize: "13px",
  lineHeight: 1.5,
  color: "var(--operon-color-text-muted)",
  margin: 0,
  flex: 1,
});

export const tileNoDescriptionStyle = css({
  fontSize: "13px",
  fontStyle: "italic",
  color: "var(--operon-color-text-subtle)",
  margin: 0,
  flex: 1,
});

export const idRowStyle = css({
  display: "flex",
  alignItems: "center",
  gap: "6px",
  minWidth: 0,
});

export const idStyle = css({
  fontFamily: "var(--operon-typography-mono)",
  fontSize: "11px",
  color: "var(--operon-color-text-subtle)",
  overflow: "hidden",
  textOverflow: "ellipsis",
  whiteSpace: "nowrap",
});

export const actionsStyle = css({
  display: "flex",
  alignItems: "center",
  gap: "4px",
  flexShrink: 0,
});

export const tileActionsStyle = css({
  display: "flex",
  alignItems: "center",
  justifyContent: "space-between",
  gap: "4px",
  marginTop: "2px",
  paddingTop: "10px",
  borderTop: "1px solid var(--operon-color-border-subtle)",
});
