/**
 * #1134 — Playwright E2E flow: claim auto-release as the freelancer.
 *
 * Open the dashboard as freelancer with a Delivered milestone whose
 * auto-release deadline has passed, then click "Claim Auto-Release" and
 * verify claim_auto_release was built with the freelancer and index.
 */
import { test, expect } from "@playwright/test";
import { startFlow } from "./support/flow";
import { TEST_ADDRESS } from "./support/mockWallet";
import { flowJob } from "./fixtures/flow";

test.skip(({ browserName }) => browserName !== "chromium", "flow tests run on chromium");

test.describe("claim auto-release flow (#1134)", () => {
  test("claim auto-release for an overdue delivered milestone", async ({ page }) => {
    const job = flowJob({
      seed: 4,
      role: "freelancer",
      milestones: [
        {
          amount: "250000000",
          status: "Delivered",
          deliveredAt: 1700000000,
          autoReleaseSeconds: 3600,
        },
      ],
    });
    const { tx, api } = await startFlow(page, [job]);

    await page.goto("/dashboard");
    await page.getByRole("button", { name: /Claim auto-release for/ }).click();

    await expect.poll(() => tx.submits.length).toBe(1);
    expect(tx.lastBuild()).toMatchObject({
      contractId: job.id,
      method: "claim_auto_release",
      sourceAddress: TEST_ADDRESS,
      args: [
        { type: "address", value: TEST_ADDRESS },
        { type: "u32", value: "0" },
      ],
    });
    api.assertNoUnexpectedCalls();
  });
});
