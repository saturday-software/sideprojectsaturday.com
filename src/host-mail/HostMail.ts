/**
 * Effect Worker that forwards hosting offers (host@sideprojectsaturday.com)
 * to Justin.
 *
 * `Cloudflare.email({ zone, matchers }).subscribe(...)` does both halves:
 * at deploy time it creates an Email Routing rule that hands mail for
 * host@ to this Worker, and at runtime it registers the `email` handler.
 * The literal rule runs ahead of the zone catch-all, so everything else
 * still goes to the site Worker's mailbox.
 *
 * Deployed by `alchemy.run.ts` on the prod stage only.
 */
import * as Cloudflare from "@alchemy.run/cloudflare";
import * as Effect from "effect/Effect";

export const HOST_MAIL_ZONE = "sideprojectsaturday.com";
export const HOST_ADDRESS = `host@${HOST_MAIL_ZONE}`;
export const FORWARD_TO = "sps@just-be.dev";

/**
 * The forward destination, registered on the account. Cloudflare emails a
 * verification link the first time it's added; forwards fail (and the
 * sender retries) until it's verified.
 */
export const ForwardDestination = Cloudflare.Email.Address("HostForwardDestination", {
  email: FORWARD_TO,
});

export default class HostMail extends Cloudflare.Worker<HostMail>()(
  "HostMail",
  { main: import.meta.filename },
  Effect.gen(function* () {
    yield* Cloudflare.email({
      zone: HOST_MAIL_ZONE,
      matchers: [{ type: "literal", field: "to", value: HOST_ADDRESS }],
      ruleName: `Forward ${HOST_ADDRESS} to ${FORWARD_TO}`,
    }).subscribe((message) => message.forward(FORWARD_TO));

    return {};
  }).pipe(Effect.provide(Cloudflare.EmailEventSourceLive)),
) {}
