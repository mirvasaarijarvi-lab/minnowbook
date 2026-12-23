import { createElement } from "react";
import { describe, expect, it } from "vitest";
import { readFileSync } from "node:fs";
import { render, emailToPlainText } from "./render.server";
import { SignupEmail } from "./signup";
import { InviteEmail } from "./invite";
import { RecoveryEmail } from "./recovery";
import { MagicLinkEmail } from "./magic-link";
import { EmailChangeEmail } from "./email-change";
import { ReauthenticationEmail } from "./reauthentication";

const confirmationUrl = "https://mimmobook.com/confirm?token=test&next=account";
const data = {
  siteName: "MimmoBook",
  siteUrl: "https://mimmobook.com",
  recipient: "guest@example.test",
  email: "old@example.test",
  newEmail: "new@example.test",
  confirmationUrl,
};

describe("supported static email rendering", () => {
  it.each([
    SignupEmail,
    InviteEmail,
    RecoveryEmail,
    MagicLinkEmail,
    EmailChangeEmail,
  ])(
    "preserves account action links and styled HTML for %s",
    async (component) => {
      const element = createElement(component, data);
      const html = await render(element);
      const text = await render(element, { plainText: true });
      expect(html).toMatch(/^<!DOCTYPE html PUBLIC/);
      expect(html).toContain(
        'href="https://mimmobook.com/confirm?token=test&amp;next=account"',
      );
      expect(html).toContain('lang="en"');
      expect(html).toContain("background-color:#3F1F5C");
      expect(html).not.toMatch(/<link[^>]+rel="preload"/);
      expect(text).toContain(confirmationUrl);
      expect(text).not.toMatch(/<[^>]+>|\u200c/);
    },
  );
  it("keeps verification codes and excludes hidden preview padding", async () => {
    const text = await render(
      createElement(ReauthenticationEmail, { token: "123456" }),
      { plainText: true },
    );
    expect(text).toContain("123456");
    expect(text).toContain("Confirm your identity");
    expect(text).not.toContain("Your verification code");
  });
  it("decodes entities, omits non-content and preserves paragraph boundaries", () => {
    expect(
      emailToPlainText(
        '<head><title>hidden</title></head><p>Fish &amp; chips</p><div data-skip-in-text="true">preview</div><p>Next<br>line</p><script>bad()</script>',
      ),
    ).toBe("Fish & chips\n\nNext\nline");
  });
  it("escapes recipient content rather than injecting markup", async () => {
    const html = await render(
      createElement(SignupEmail, {
        ...data,
        recipient: '<script>alert("x")</script>',
      }),
    );
    expect(html).not.toContain('<script>alert("x")</script>');
    expect(html).toContain("&lt;script&gt;");
  });
  it("converts deeply nested templates without recursive stack overflow", () => {
    expect(
      emailToPlainText("<div>".repeat(5000) + "123456" + "</div>".repeat(5000)),
    ).toBe("123456");
  });
  it("keeps vulnerable DOM utilities and old email renderers out of both locks", () => {
    const npm = JSON.parse(readFileSync("package-lock.json", "utf8"));
    for (const name of Object.keys(npm.packages))
      expect(name).not.toMatch(
        /node_modules\/(domutils|html-to-text|htmlparser2|@react-email\/(components|render))$/,
      );
    const bun = readFileSync("bun.lock", "utf8");
    expect(bun).not.toMatch(
      /"(?:[^"\n]*\/)?(?:domutils|html-to-text|htmlparser2|@react-email\/(?:components|render))": \[/,
    );
  });
});
