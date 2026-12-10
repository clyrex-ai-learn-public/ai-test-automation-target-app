import { ProductBrowser } from "@/components/store";
import { categories, products } from "@/lib/catalog";

export default async function ProductsPage({ searchParams }: { searchParams: Promise<{ [key: string]: string | string[] | undefined }> }) {
  const requestedCategory = (await searchParams).category;
  const selectedCategory = typeof requestedCategory === "string"
    ? categories.find((category) => category.id === requestedCategory)
    : undefined;

  return <ProductBrowser
    key={selectedCategory?.id ?? "all"}
    initialItems={products}
    initialCategory={selectedCategory?.id ?? "all"}
    title={selectedCategory ? `${selectedCategory.name} collection` : "Shop all"}
    subtitle={selectedCategory ? `Browse ${selectedCategory.name.toLowerCase()} styles and everyday essentials.` : "Thoughtful everyday pieces for men, women and children."}
  />;
}
