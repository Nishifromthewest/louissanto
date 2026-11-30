import type { Metadata } from "next";
import { TextPage } from "@/components/site/TextPage";
import { body, lastUpdated, readContent } from "@/lib/content";
import { Markdown } from "@/lib/markdown";

export const metadata: Metadata = { title: "Privacy policy" };

/** Copy lives in content/legal/privacy.md. */
export default async function Page() {
  const source = await readContent("legal", "privacy");
  return (
    <TextPage title="Privacy policy" current="/privacy" updated={lastUpdated(source)}>
      <Markdown source={body(source)} />
    </TextPage>
  );
}
