import type { Metadata } from "next";
import { TextPage } from "@/components/site/TextPage";
import { body, lastUpdated, readContent } from "@/lib/content";
import { Markdown } from "@/lib/markdown";

export const metadata: Metadata = { title: "Cookies" };

/** Copy lives in content/pages/cookies.md. */
export default async function Page() {
  const source = await readContent("pages", "cookies");
  return (
    <TextPage title="Cookies" current="/cookies" updated={lastUpdated(source)}>
      <Markdown source={body(source)} />
    </TextPage>
  );
}
