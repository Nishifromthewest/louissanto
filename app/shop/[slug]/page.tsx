import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { ProductMore } from "@/components/product/ProductMore";
import { ProductView } from "@/components/product/ProductView";
import { getVisibleProduct, getVisibleProducts } from "@/lib/catalog";

export async function generateStaticParams() {
  const products = await getVisibleProducts();
  return products.map((p) => ({ slug: p.slug }));
}

export async function generateMetadata({ params }: PageProps<"/shop/[slug]">): Promise<Metadata> {
  const { slug } = await params;
  const product = await getVisibleProduct(slug);
  if (!product) return {};
  const image = product.images[0];
  return {
    title: product.name,
    description: product.description,
    openGraph: image ? { images: [{ url: image.src, alt: image.alt }] } : undefined,
  };
}

export default async function ProductPage({ params }: PageProps<"/shop/[slug]">) {
  const { slug } = await params;
  const products = await getVisibleProducts();
  const index = products.findIndex((p) => p.slug === slug);
  if (index < 0) notFound();
  const product = products[index];
  const next = products.length > 1 ? products[(index + 1) % products.length] : null;
  return (
    <>
      <ProductView product={product} />
      <ProductMore product={product} next={next} />
    </>
  );
}
