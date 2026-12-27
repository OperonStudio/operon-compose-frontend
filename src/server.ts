import handler, { createServerEntry } from "@tanstack/react-start/server-entry";
import { FRAME_ANCESTORS } from "#/common/framing";

/**
 * Every page says who may frame it. Here and not in Nitro's route rules: on
 * Vercel a rule for every address ends the matching before the API forwards.
 */
export default createServerEntry({
  async fetch(request, options) {
    const response = await handler.fetch(request, options);
    response.headers.set("Content-Security-Policy", FRAME_ANCESTORS);
    return response;
  },
});
