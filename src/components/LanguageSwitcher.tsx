"use client";

import { useRouter } from "next/navigation";
import { LANG_LABELS, LANGS, type Lang } from "@/lib/i18n";
import { useLang } from "./i18n-context";

export default function LanguageSwitcher() {
  const lang = useLang();
  const router = useRouter();

  function pick(next: Lang) {
    if (next === lang) return;
    document.cookie = `sd-lang=${next};path=/;max-age=31536000;samesite=lax`;
    router.refresh();
  }

  return (
    <div className="lang-switch" aria-label="Language">
      {LANGS.map((l) => (
        <button key={l} className={l === lang ? "active" : ""} onClick={() => pick(l)} title={LANG_LABELS[l]}>
          {l.toUpperCase()}
        </button>
      ))}
    </div>
  );
}
