import type { Metadata } from "next";
import { TextPage } from "@/components/site/TextPage";
import { body, lastUpdated, readContent } from "@/lib/content";
import { Markdown } from "@/lib/markdown";

export const metadata: Metadata = { title: "Legal notice" };

/** Copy lives in content/legal/legal-notice.md. */
export default async function Page() {
  const source = await readContent("legal", "legal-notice");
  return (
    <TextPage title="Legal notice" current="/legal" updated={lastUpdated(source)}>
      <Markdown source={body(source)} />
    </TextPage>
  );
}
