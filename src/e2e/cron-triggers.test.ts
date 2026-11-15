import { commands } from "vitest/browser";
import { describe, expect, test } from "vitest";

declare module "vitest/browser" {
  interface BrowserCommands {
    seedVerifiedSubscriber(
      email: string,
      isParticipant?: boolean,
    ): Promise<void>;
    triggerCron(cron: string): Promise<number>;
    waitForSentEmail(timeoutMs?: number): Promise<string>;
  }
}

// Side Project Saturday is on hiatus (src/lib/hiatus.ts): the scheduled
// handler must not email anyone, even if a cron fires.
describe("e2e: cron triggers (hiatus)", () => {
  for (const cron of ["0 13 * * WED", "0 13 * * FRI"]) {
    test(`"${cron}" sends no email while on hiatus`, async () => {
      await commands.seedVerifiedSubscriber(`cron-${Date.now()}@example.com`);

      const status = await commands.triggerCron(cron);
      expect(status).toBe(200);

      await expect(commands.waitForSentEmail(5_000)).rejects.toThrow(/No email/);
    });
  }
});
