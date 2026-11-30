import type { Metadata } from "next";
import { TextPage } from "@/components/site/TextPage";
import { body, lastUpdated, readContent } from "@/lib/content";
import { Markdown } from "@/lib/markdown";

export const metadata: Metadata = { title: "Contact" };

/** Copy lives in content/pages/contact.md. */
export default async function Page() {
  const source = await readContent("pages", "contact");
  return (
    <TextPage title="Contact" current="/contact" updated={lastUpdated(source)}>
      <Markdown source={body(source)} />
    </TextPage>
  );
}
