import Experience from "@/components/Experience";
import { LangProvider } from "@/components/i18n-context";
import { readCandidates, readEvents } from "@/lib/data";
import { serverLang } from "@/lib/server-lang";

export const revalidate = 1800;

export default async function Home() {
  const events = readEvents();
  const candidates = readCandidates();
  const lang = await serverLang();
  return (
    <LangProvider lang={lang}>
      <Experience events={events} candidates={candidates} />
    </LangProvider>
  );
}
