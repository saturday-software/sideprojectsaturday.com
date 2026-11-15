import { defineAction, ActionError } from "astro:actions";

export const space = {
  // The public buzzer is off while Side Project Saturday is on hiatus
  // (src/lib/hiatus.ts). Kept as an action so old form posts get a clear error.
  buzz: defineAction({
    accept: "form",
    handler: async (_input, _context) => {
      throw new ActionError({
        code: "FORBIDDEN",
        message: "Side Project Saturday is on hiatus. The door buzzer is turned off.",
      });
    },
  }),
};
