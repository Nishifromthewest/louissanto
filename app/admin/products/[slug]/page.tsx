import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { requireAdmin } from "@/lib/admin/auth";
import { getProductForAdmin } from "@/lib/admin/store";
import { stripeConfigured } from "@/lib/admin/stripeSync";
import { ProductForm } from "@/components/admin/ProductForm";

export const metadata: Metadata = { title: "Edit piece" };

export default async function EditProductPage({ params, searchParams }: PageProps<"/admin/products/[slug]">) {
  await requireAdmin();
  const { slug } = await params;
  const query = await searchParams;
  const product = await getProductForAdmin(slug);
  if (!product) notFound();

  const note = typeof query.note === "string" ? query.note.slice(0, 300) : query.saved ? null : undefined;
  return (
    <ProductForm
      key={product.slug}
      product={product}
      defaults={{ itemNumber: product.itemNumber, drop: product.drop }}
      stripeReady={stripeConfigured()}
      savedNote={note}
    />
  );
}
