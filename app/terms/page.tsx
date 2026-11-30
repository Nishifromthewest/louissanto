import type { Metadata } from "next";
import { TextPage } from "@/components/site/TextPage";
import { body, lastUpdated, readContent } from "@/lib/content";
import { Markdown } from "@/lib/markdown";

export const metadata: Metadata = { title: "Terms of sale" };

/** Copy lives in content/legal/terms.md. */
export default async function Page() {
  const source = await readContent("legal", "terms");
  return (
    <TextPage title="Terms of sale" current="/terms" updated={lastUpdated(source)}>
      <Markdown source={body(source)} />
    </TextPage>
  );
}
