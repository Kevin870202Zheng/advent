import { headers } from "next/headers";
import { isLang, type Lang } from "./i18n";

export async function serverLang(): Promise<Lang> {
  const h = await headers();
  const value = h.get("x-sd-lang");
  return isLang(value) ? value : "zh";
}
