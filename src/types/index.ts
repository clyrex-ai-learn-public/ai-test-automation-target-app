export type Category = { id: string; slug: string; name: string };

export type Collection = {
  id: string;
  slug: string;
  name: string;
  description: string;
  featured: boolean;
  theme: string;
};

export type Product = {
  id: string;
  slug: string;
  name: string;
  description: string;
  price: number;
  originalPrice?: number;
  categoryId: string;
  collectionIds: string[];
  images: string[];
  photo?: string;
  available: boolean;
  stock: number;
  createdAt: string;
  featured: boolean;
  attributes?: Record<string, string>;
};

export type DemoUser = { id: string; name: string; email: string };
export type CartLine = { productId: string; quantity: number };
export type Shipping = {
  fullName: string;
  email: string;
  phone: string;
  address: string;
  city: string;
  state: string;
  postalCode: string;
  country: string;
};
export type OrderLine = { productId: string; name: string; price: number; quantity: number; image: string };
export type DemoOrder = {
  id: string;
  userEmail: string;
  items: OrderLine[];
  subtotal: number;
  shipping: Shipping;
  status: "Confirmed";
  createdAt: string;
};
