import { HomeCampaign } from "@/components/home/HomeCampaign";
import { getVisibleProducts } from "@/lib/catalog";

/*
  Home: an editorial, campaign-led landing page after the ADER error home.
  Full-bleed campaign images stacked one after another, each with a short
  caption, rather than a list of products. See components/home/HomeCampaign.
*/
export default async function Home() {
  const products = await getVisibleProducts();
  return <HomeCampaign products={products} />;
}
