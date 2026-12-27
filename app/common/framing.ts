import { CONSOLE_URLS } from "./consoles";

/**
 * Who may show this console in a frame: Operon's own addresses and nobody else.
 *
 * Without it any website could lay its own page over ours and have somebody
 * click here without seeing it.
 */
export const FRAME_ANCESTORS = [
  "frame-ancestors 'self'",
  ...Object.values(CONSOLE_URLS).filter(Boolean),
  ...(import.meta.env.PROD ? ["https://www.operonstudio.tech"] : []),
].join(" ");
