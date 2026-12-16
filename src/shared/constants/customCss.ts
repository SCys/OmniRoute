export const CUSTOM_CSS_SETTING_KEY = "customCss";
export const CUSTOM_CSS_STYLE_ID = "omniroute-custom-css";
export const CUSTOM_CSS_MAX_LENGTH = 100_000;

export function normalizeCustomCss(value: unknown): string {
  return typeof value === "string" ? value : "";
}

/**
 * Custom CSS is rendered inside a raw-text `<style>` element: the HTML parser closes that
 * element at the first `</style` sequence, regardless of CSS quoting. Escape the leading `<`
 * as a CSS hex escape so stored CSS cannot break out of the element. The replacement reads as
 * the same CSS token inside strings and comments while never forming the HTML end tag.
 */
export function formatCustomCssForStyleTag(css: string): string {
  return css.replace(/<\/style/gi, (match) => `\\3c ${match.slice(1)}`);
}

export function applyCustomCssStyle(css: string): void {
  if (typeof document === "undefined") return;
  let element = document.getElementById(CUSTOM_CSS_STYLE_ID) as HTMLStyleElement | null;
  if (!css.trim()) {
    element?.remove();
    return;
  }
  if (!element) {
    element = document.createElement("style");
    element.id = CUSTOM_CSS_STYLE_ID;
    document.head.appendChild(element);
  }
  element.textContent = css;
}
