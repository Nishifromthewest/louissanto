import type { Metadata } from "next";
import { TextPage } from "@/components/site/TextPage";
import { body, lastUpdated, readContent } from "@/lib/content";
import { Markdown } from "@/lib/markdown";

export const metadata: Metadata = { title: "Size guide" };

/** Copy lives in content/pages/size-guide.md. */
export default async function Page() {
  const source = await readContent("pages", "size-guide");
  return (
    <TextPage title="Size guide" current="/size-guide" updated={lastUpdated(source)}>
      <Markdown source={body(source)} />
    </TextPage>
  );
}
