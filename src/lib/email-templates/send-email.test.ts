import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { SignupEmail } from "./signup";
import { TEMPLATES } from "./registry";
import { sendTemplateEmail } from "./send-email";

const { send, FakeEmailAPIError } = vi.hoisted(() => ({
  send: vi.fn(),
  FakeEmailAPIError: class extends Error {
    code = "recipient_suppressed";
  },
}));
vi.mock("@lovable.dev/email-js", () => ({
  sendLovableEmail: send,
  EmailAPIError: FakeEmailAPIError,
}));

describe("email delivery with the replacement renderer", () => {
  beforeEach(() => {
    vi.stubEnv("LOVABLE_API_KEY", "local-test-only");
    send.mockReset().mockResolvedValue(undefined);
    TEMPLATES["render-test"] = {
      component: SignupEmail,
      subject: "Confirm your account",
    };
  });
  afterEach(() => {
    delete TEMPLATES["render-test"];
    vi.unstubAllEnvs();
  });
  const options = {
    idempotencyKey: "render-test",
    replyTo: "owner@example.test",
    templateData: {
      siteName: "MimmoBook",
      recipient: "guest@example.test",
      confirmationUrl: "https://mimmobook.com/confirm?token=test",
    },
  };
  it("provides HTML and usable text without changing sender or retry identity", async () => {
    expect(
      await sendTemplateEmail("render-test", "guest@example.test", options),
    ).toEqual({ sent: true });
    expect(send).toHaveBeenCalledTimes(1);
    expect(send.mock.calls[0]![0]).toMatchObject({
      to: "guest@example.test",
      subject: "Confirm your account",
      from: { name: "MimmoBook", address: "noreply@mimmobook.com" },
      sender_domain: "notify.mimmobook.com",
      idempotency_key: "render-test",
      reply_to: "owner@example.test",
      purpose: "transactional",
    });
    expect(send.mock.calls[0]![0].html).toContain("Verify Email");
    expect(send.mock.calls[0]![0].text).toContain(
      options.templateData.confirmationUrl,
    );
  });
  it("keeps suppressed recipients an expected outcome", async () => {
    send.mockRejectedValue(new FakeEmailAPIError());
    expect(
      await sendTemplateEmail("render-test", "guest@example.test", options),
    ).toEqual({ sent: false, reason: "recipient_suppressed" });
  });
  it("does not swallow delivery failures", async () => {
    send.mockRejectedValue(new Error("delivery failed"));
    await expect(
      sendTemplateEmail("render-test", "guest@example.test", options),
    ).rejects.toThrow("delivery failed");
  });
});
