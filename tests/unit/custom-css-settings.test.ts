import test from "node:test";
import assert from "node:assert/strict";

import {
  CUSTOM_CSS_MAX_LENGTH,
  formatCustomCssForStyleTag,
  normalizeCustomCss,
} from "../../src/shared/constants/customCss.ts";
import { updateSettingsSchema } from "../../src/shared/validation/settingsSchemas.ts";

test("customCss is accepted by the settings PATCH schema", () => {
  const css = ":root { --ci-color-accent: #2563eb; }";
  const validation = updateSettingsSchema.safeParse({ customCss: css });

  assert.equal(validation.success, true);
  if (!validation.success) return;
  assert.equal(validation.data.customCss, css);
});

test("customCss accepts clearing with an empty string and rejects non-strings", () => {
  assert.equal(updateSettingsSchema.safeParse({ customCss: "" }).success, true);
  assert.equal(updateSettingsSchema.safeParse({ customCss: 42 }).success, false);
});

test("customCss rejects payloads above the length limit", () => {
  const atLimit = updateSettingsSchema.safeParse({
    customCss: "a".repeat(CUSTOM_CSS_MAX_LENGTH),
  });
  const overLimit = updateSettingsSchema.safeParse({
    customCss: "a".repeat(CUSTOM_CSS_MAX_LENGTH + 1),
  });

  assert.equal(atLimit.success, true);
  assert.equal(overLimit.success, false);
});

test("formatCustomCssForStyleTag cannot emit a closing style tag", () => {
  const input = `.x::after { content: "</STYLE><script>alert(1)</script>"; }`;
  const formatted = formatCustomCssForStyleTag(input);

  assert.equal(/<\/style/i.test(formatted), false);
  assert.match(formatted, /\\3c \/STYLE>/);
});

test("formatCustomCssForStyleTag leaves ordinary CSS untouched", () => {
  const css = ".card { color: var(--color-text-main); }";
  assert.equal(formatCustomCssForStyleTag(css), css);
});

test("normalizeCustomCss returns a string only for stored strings", () => {
  assert.equal(normalizeCustomCss(".a { color: red; }"), ".a { color: red; }");
  assert.equal(normalizeCustomCss(null), "");
  assert.equal(normalizeCustomCss({ css: "body {}" }), "");
});
