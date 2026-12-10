import { notFound } from "next/navigation";
import { ProductBrowser } from "@/components/store";
import { collections, products } from "@/lib/catalog";

export function generateStaticParams() {
  return collections.map((collection) => ({ slug: collection.slug }));
}

export default async function CollectionPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const collection = collections.find((item) => item.slug === slug);
  if (!collection) notFound();
  return <ProductBrowser initialItems={products.filter((product) => product.collectionIds.includes(collection.id))} title={collection.name} subtitle={collection.description} />;
}
