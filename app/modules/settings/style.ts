import { css } from "@morph-css/kit";

export const sectionStyle = css({
  display: "flex",
  flexDirection: "column",
  gap: "12px",
});

export const headingStyle = css({
  margin: 0,
  fontSize: "var(--operon-font-size-lg)",
  fontWeight: 600,
  letterSpacing: "-0.02em",
});

export const personStyle = css({
  display: "inline-flex",
  alignItems: "center",
  gap: "8px",
});

export const messageStyle = css({ margin: 0, lineHeight: 1.5 });
