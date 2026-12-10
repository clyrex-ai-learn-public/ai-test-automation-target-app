import categoriesJson from "@/data/categories.json";
import collectionsJson from "@/data/collections.json";
import productsJson from "@/data/products.json";
import type { Category, Collection, Product } from "@/types";

export const categories = categoriesJson as Category[];
export const collections = collectionsJson as Collection[];

const modeledLooks: Record<string, string> = {
  "coastline-tote": "/images/fashion/look-street.jpg",
  "terra-slide-sandals": "/images/fashion/look-neutral.jpg",
  "weekender-sunglasses": "/images/fashion/look-street.jpg",
  "linen-weekend-shirt": "/images/fashion/look-linen.jpg",
  "sunwashed-cotton-tee": "/images/fashion/look-street.jpg",
  "meadow-wrap-dress": "/images/fashion/campaign-editorial.jpg",
  "evergreen-beanie": "/images/fashion/look-tailoring.jpg",
  "harbor-knit-cardigan": "/images/fashion/look-tailoring.jpg",
  "cedar-wool-socks": "/images/fashion/look-tailoring.jpg",
  "northline-hiker-boots": "/images/fashion/look-tailoring.jpg",
  "alpine-puffer-vest": "/images/fashion/look-tailoring.jpg",
  "little-lake-backpack": "/images/fashion/look-street.jpg",
  "weekend-lounge-set": "/images/fashion/look-knit.jpg",
  "driftwood-low-tops": "/images/fashion/look-neutral.jpg",
  "soft-focus-scarf": "/images/fashion/look-tailoring.jpg",
  "tideline-water-bottle": "/images/products/tideline-water-bottle.svg",
  "field-notes-journal": "/images/products/field-notes-journal.svg",
  "little-daylight-tee": "/images/products/little-daylight-tee.svg",
  "playday-cotton-shorts": "/images/products/playday-cotton-shorts.svg",
  "cloud-patch-sweatshirt": "/images/products/cloud-patch-sweatshirt.svg",
};

export const products: Product[] = productsJson.map((product) => {
  const attributes = Object.entries(product.attributes ?? {}).reduce<Record<string, string>>((result, [key, value]) => {
    if (typeof value === "string") result[key] = value;
    return result;
  }, {});
  return { ...product, attributes, photo: modeledLooks[product.slug] };
});

export const getCategory = (id: string) => categories.find((category) => category.id === id);
export const getCollection = (slug: string) => collections.find((collection) => collection.slug === slug);
export const getProduct = (slug: string) => products.find((product) => product.slug === slug);
export const getProductById = (id: string) => products.find((product) => product.id === id);
export const formatPrice = (price: number) => new Intl.NumberFormat("en-US", { style: "currency", currency: "USD", maximumFractionDigits: 0 }).format(price);
