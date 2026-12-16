import { CUSTOM_CSS_SETTING_KEY, normalizeCustomCss } from "@/shared/constants/customCss";
import { getExistingDbInstance } from "./singleton";

/** Read the root-layout custom CSS without initializing storage during build-time rendering. */
export function getStoredCustomCss(): string {
  const db = getExistingDbInstance();
  if (!db) return "";
  const row = db
    .prepare("SELECT value FROM key_value WHERE namespace = 'settings' AND key = ?")
    .get(CUSTOM_CSS_SETTING_KEY) as { value?: unknown } | undefined;
  if (typeof row?.value !== "string") return "";
  try {
    return normalizeCustomCss(JSON.parse(row.value));
  } catch {
    return "";
  }
}
