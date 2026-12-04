import ReviewPanel from "@/components/ReviewPanel";
import { LangProvider } from "@/components/i18n-context";
import { readCandidates } from "@/lib/data";
import { serverLang } from "@/lib/server-lang";

export const dynamic = "force-dynamic";

export default async function ReviewPage() {
  const lang = await serverLang();
  return (
    <LangProvider lang={lang}>
      <ReviewPanel initial={readCandidates()} />
    </LangProvider>
  );
}
