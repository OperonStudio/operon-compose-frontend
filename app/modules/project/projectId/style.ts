import { css } from "@morph-css/kit";

export const columnsStyle = css({
  flex: 1,
  display: "grid",
  gridTemplateColumns: "minmax(0, 1fr) 340px",
  minWidth: 0,
  "@media (max-width: 1180px)": {
    gridTemplateColumns: "minmax(0, 1fr)",
  },
});

export const paneStyle = css({
  flex: 1,
  minWidth: 0,
  maxWidth: "1240px",
  padding: "24px 32px 64px",
  "@media (max-width: 860px)": {
    padding: "20px 16px 48px",
  },
});
