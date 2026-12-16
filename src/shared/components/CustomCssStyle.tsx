import { CUSTOM_CSS_STYLE_ID, formatCustomCssForStyleTag } from "@/shared/constants/customCss";
import { getStoredCustomCss } from "@/lib/db/customCss";

/** Server-rendered custom CSS from Settings → Appearance, emitted before first paint. */
export function CustomCssStyle() {
  const css = formatCustomCssForStyleTag(getStoredCustomCss());
  if (!css.trim()) return null;
  return <style id={CUSTOM_CSS_STYLE_ID} dangerouslySetInnerHTML={{ __html: css }} />;
}
