import { css } from "@morph-css/kit";

export const columnsStyle = css({
  display: "grid",
  gridTemplateColumns: "minmax(0, 1fr) 340px",
  alignItems: "start",
  gap: "16px",
  "@media (max-width: 1180px)": {
    gridTemplateColumns: "minmax(0, 1fr)",
  },
});

export const formStyle = css({
  display: "flex",
  flexDirection: "column",
  gap: "16px",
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

export const noteStyle = css({
  margin: 0,
  maxWidth: "70ch",
  color: "var(--operon-color-text-muted)",
});

export const dangerTextStyle = css({
  margin: 0,
  flex: "1 1 280px",
  maxWidth: "60ch",
  color: "var(--operon-color-text-muted)",
});
