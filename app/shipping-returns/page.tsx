import type { Metadata } from "next";
import { TextPage } from "@/components/site/TextPage";
import { body, lastUpdated, readContent } from "@/lib/content";
import { Markdown } from "@/lib/markdown";

export const metadata: Metadata = { title: "Shipping & returns" };

/** Copy lives in content/legal/shipping-returns.md. */
export default async function Page() {
  const source = await readContent("legal", "shipping-returns");
  return (
    <TextPage title="Shipping & returns" current="/shipping-returns" updated={lastUpdated(source)}>
      <Markdown source={body(source)} />
    </TextPage>
  );
}
