import type { Metadata } from "next";
import { requireAdmin } from "@/lib/admin/auth";
import { listProductsForAdmin, nextItemNumber } from "@/lib/admin/store";
import { stripeConfigured } from "@/lib/admin/stripeSync";
import { ProductForm } from "@/components/admin/ProductForm";

export const metadata: Metadata = { title: "New piece" };

export default async function NewProductPage() {
  await requireAdmin();
  const [itemNumber, products] = await Promise.all([nextItemNumber(), listProductsForAdmin()]);
  const drop = products.at(-1)?.drop ?? "Drop 01";
  return <ProductForm defaults={{ itemNumber, drop }} stripeReady={stripeConfigured()} />;
}
