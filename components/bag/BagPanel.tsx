import { getBagCatalog } from "@/lib/bag/catalog";
import { BagPanelClient } from "./BagPanelClient";

/** Slide-in bag. Render once inside <BagProvider>, e.g. in app/layout.tsx. */
export async function BagPanel() {
  const catalog = await getBagCatalog();
  return <BagPanelClient catalog={catalog} />;
}
