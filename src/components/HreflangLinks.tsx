import { LANGS, SEO_BASE } from "@/lib/i18n";

/** React 19 会把这些 link 提升到 <head>，为 9 种语言提供可抓取的独立 URL。 */
export default function HreflangLinks({ path }: { path: string }) {
  return (
    <>
      <link rel="canonical" href={`${SEO_BASE}${path}`} />
      {LANGS.map((l) => (
        <link key={l} rel="alternate" hrefLang={l} href={`${SEO_BASE}${path}?lang=${l}`} />
      ))}
      <link rel="alternate" hrefLang="x-default" href={`${SEO_BASE}${path}`} />
    </>
  );
}
