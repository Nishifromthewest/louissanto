import type { Metadata } from "next";
import { TextPage } from "@/components/site/TextPage";
import { body, lastUpdated, readContent } from "@/lib/content";
import { Markdown } from "@/lib/markdown";

export const metadata: Metadata = { title: "FAQ" };

/** Copy lives in content/pages/faq.md. */
export default async function Page() {
  const source = await readContent("pages", "faq");
  return (
    <TextPage title="FAQ" current="/faq" updated={lastUpdated(source)}>
      <Markdown source={body(source)} accordion />
    </TextPage>
  );
}
