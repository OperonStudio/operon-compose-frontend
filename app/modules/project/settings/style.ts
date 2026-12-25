import { css } from "@morph-css/kit";

export const formStyle = css({
  display: "flex",
  flexDirection: "column",
  gap: "16px",
  maxWidth: "520px",
  paddingBottom: "10px",
});

export const saveStyle = css({ "&&": { alignSelf: "flex-start" } });

export const dangerStyle = css({
  display: "flex",
  flexWrap: "wrap",
  alignItems: "center",
  justifyContent: "space-between",
  gap: "12px 24px",
  paddingBottom: "10px",
});

export const dangerTextStyle = css({
  margin: 0,
  flex: "1 1 280px",
  maxWidth: "60ch",
  color: "var(--operon-color-text-muted)",
});
