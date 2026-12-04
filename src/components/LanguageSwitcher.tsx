"use client";

import { useRouter } from "next/navigation";
import { LANG_LABELS, LANGS, isLang, type Lang } from "@/lib/i18n";
import { useLang } from "./i18n-context";

export default function LanguageSwitcher() {
  const lang = useLang();
  const router = useRouter();

  function pick(e: React.ChangeEvent<HTMLSelectElement>) {
    const next = e.target.value;
    if (!isLang(next) || next === lang) return;
    document.cookie = `sd-lang=${next};path=/;max-age=31536000;samesite=lax`;
    const url = new URL(window.location.href);
    url.searchParams.set("lang", next);
    router.push(url.pathname + url.search, { scroll: false });
  }

  return (
    <select className="lang-select" value={lang} onChange={pick} aria-label="Language" title="Language">
      {LANGS.map((l: Lang) => (
        <option key={l} value={l}>{LANG_LABELS[l]}</option>
      ))}
    </select>
  );
}
