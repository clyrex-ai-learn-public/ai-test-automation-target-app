"use client";

import Link from "next/link";
import Image from "next/image";
import { createContext, useCallback, useContext, useMemo, useState, useSyncExternalStore, type FormEvent, type ReactNode } from "react";
import { useRouter } from "next/navigation";
import { categories, collections, formatPrice, getCategory, getProductById } from "@/lib/catalog";
import type { CartLine, DemoOrder, DemoUser, Product, Shipping } from "@/types";

const CART_KEY = "littlewild-cart-v1";
const ORDERS_KEY = "littlewild-orders-v1";
const CART_EVENT = "littlewild-cart-change";
const ORDERS_EVENT = "littlewild-orders-change";
const EMPTY_CART: CartLine[] = [];
const EMPTY_CART_SNAPSHOT = { cart: EMPTY_CART, hydrated: false };
const EMPTY_ORDERS: DemoOrder[] = [];
let cartSnapshot: { cart: CartLine[]; hydrated: boolean } | null = null;
let ordersSnapshot: DemoOrder[] | null = null;

function readCart(): CartLine[] {
  try {
    const saved: unknown = JSON.parse(localStorage.getItem(CART_KEY) ?? "[]");
    if (!Array.isArray(saved)) return [];
    return saved.flatMap((line: unknown) => {
      if (!line || typeof line !== "object" || !("productId" in line) || !("quantity" in line)) return [];
      if (typeof line.productId !== "string" || typeof line.quantity !== "number" || !Number.isInteger(line.quantity) || line.quantity < 1) return [];
      const product = getProductById(line.productId);
      if (!product?.available) return [];
      return [{ productId: product.id, quantity: Math.min(product.stock, line.quantity) }];
    });
  } catch {
    return [];
  }
}

function getCartSnapshot() {
  if (typeof window === "undefined") return EMPTY_CART_SNAPSHOT;
  if (!cartSnapshot) cartSnapshot = { cart: readCart(), hydrated: true };
  return cartSnapshot;
}

function subscribeCart(callback: () => void) {
  const onStorage = (event: StorageEvent) => {
    if (event.key !== CART_KEY) return;
    cartSnapshot = { cart: readCart(), hydrated: true };
    callback();
  };
  window.addEventListener("storage", onStorage);
  window.addEventListener(CART_EVENT, callback);
  return () => {
    window.removeEventListener("storage", onStorage);
    window.removeEventListener(CART_EVENT, callback);
  };
}

function updateCart(cart: CartLine[]) {
  localStorage.setItem(CART_KEY, JSON.stringify(cart));
  cartSnapshot = { cart, hydrated: true };
  window.dispatchEvent(new Event(CART_EVENT));
}

function readOrders(): DemoOrder[] {
  try {
    const value: unknown = JSON.parse(localStorage.getItem(ORDERS_KEY) ?? "[]");
    return Array.isArray(value) ? value as DemoOrder[] : [];
  } catch {
    return [];
  }
}

function getOrdersSnapshot() {
  if (typeof window === "undefined") return EMPTY_ORDERS;
  if (!ordersSnapshot) ordersSnapshot = readOrders();
  return ordersSnapshot;
}

function subscribeOrders(callback: () => void) {
  const onStorage = (event: StorageEvent) => {
    if (event.key !== ORDERS_KEY) return;
    ordersSnapshot = readOrders();
    callback();
  };
  window.addEventListener("storage", onStorage);
  window.addEventListener(ORDERS_EVENT, callback);
  return () => {
    window.removeEventListener("storage", onStorage);
    window.removeEventListener(ORDERS_EVENT, callback);
  };
}

function saveOrder(order: DemoOrder) {
  const next = [order, ...getOrdersSnapshot()];
  localStorage.setItem(ORDERS_KEY, JSON.stringify(next));
  ordersSnapshot = next;
  window.dispatchEvent(new Event(ORDERS_EVENT));
}

type StoreContextValue = {
  cart: CartLine[];
  hydrated: boolean;
  add: (productId: string, quantity?: number) => void;
  setQuantity: (productId: string, quantity: number) => void;
  remove: (productId: string) => void;
  clear: () => void;
};
const StoreContext = createContext<StoreContextValue | null>(null);

export function StoreProvider({ children }: { children: ReactNode }) {
  const snapshot = useSyncExternalStore(subscribeCart, getCartSnapshot, () => EMPTY_CART_SNAPSHOT);
  const { cart, hydrated } = snapshot;

  const add = useCallback((productId: string, quantity = 1) => {
    const product = getProductById(productId);
    if (!product?.available || quantity < 1) return;
    const current = getCartSnapshot().cart;
      const present = current.find((line) => line.productId === productId)?.quantity ?? 0;
      const next = Math.min(product.stock, present + quantity);
      updateCart(current.some((line) => line.productId === productId)
        ? current.map((line) => line.productId === productId ? { ...line, quantity: next } : line)
        : [...current, { productId, quantity: next }]);
  }, []);

  const setQuantity = useCallback((productId: string, quantity: number) => {
    const product = getProductById(productId);
    const current = getCartSnapshot().cart;
    if (!product) { updateCart(current.filter((line) => line.productId !== productId)); return; }
    updateCart(current.map((line) => line.productId === productId ? { ...line, quantity: Math.max(1, Math.min(product.stock, Math.floor(quantity) || 1)) } : line));
  }, []);

  const value = useMemo(() => ({ cart, hydrated, add, setQuantity, remove: (productId: string) => updateCart(getCartSnapshot().cart.filter((line) => line.productId !== productId)), clear: () => updateCart([]) }), [cart, hydrated, add, setQuantity]);
  return <StoreContext.Provider value={value}>{children}</StoreContext.Provider>;
}

export function useStore() {
  const context = useContext(StoreContext);
  if (!context) throw new Error("useStore must be used inside StoreProvider");
  return context;
}

export function SiteHeader({ user }: { user: DemoUser | null }) {
  const { cart, hydrated } = useStore();
  const count = cart.reduce((total, line) => total + line.quantity, 0);
  const router = useRouter();
  async function logout() {
    await fetch("/api/auth/logout", { method: "POST" });
    router.refresh();
    router.push("/");
  }
  return <header className="site-header">
    <div className="announcement"><span>Complimentary shipping on orders over $100</span><span className="announcement-divider">✳</span><span>Easy 14-day returns</span></div>
    <div className="nav-wrap">
      <Link className="brand" href="/" aria-label="The ColoClothes home"><span className="brand-the">The</span> Colo<span className="brand-clothes">Clothes</span><span className="brand-period">.</span></Link>
      <nav className="main-nav" aria-label="Main navigation">
        <Link href="/products">New in</Link><Link href="/products?category=women">Women</Link><Link href="/products?category=men">Men</Link><Link href="/products?category=child">Child</Link><Link href="/products">Shop all</Link>
      </nav>
      <div className="nav-actions">
        {user ? <><Link className="nav-account" href="/orders">My orders</Link><button className="nav-account logout-button" onClick={logout}>Log out</button></> : <Link className="nav-account" href="/login">Sign in</Link>}
        <Link className="bag-link" href="/cart" aria-label={`Shopping bag, ${hydrated ? count : 0} items`}><span className="bag-icon">♧</span><span>Bag</span><span className="bag-count">{hydrated ? count : 0}</span></Link>
      </div>
    </div>
    <div className="mobile-nav"><Link href="/products">New in</Link><Link href="/products?category=women">Women</Link><Link href="/products?category=men">Men</Link><Link href="/products?category=child">Child</Link><Link href="/products">Shop all</Link></div>
  </header>;
}

export function SiteFooter() {
  return <footer className="site-footer"><div className="footer-top"><div><Link className="brand footer-brand" href="/" aria-label="The ColoClothes home"><span className="brand-the">The</span> Colo<span className="brand-clothes">Clothes</span><span className="brand-period">.</span></Link><p>Everyday style, thoughtfully chosen.</p></div><div className="footer-links"><Link href="/products">Shop everything</Link><Link href="/products?category=women">The women&apos;s edit</Link><Link href="/products?category=men">The men&apos;s edit</Link><Link href="/products?category=child">The children&apos;s edit</Link><Link href="/cart">Your bag</Link></div><div className="footer-note"><span>GOOD STYLE, GOOD EVERY DAY</span><p>A small shop built for browsing. Orders stay in this browser; no payments or shipments are processed.</p></div></div><div className="footer-bottom"><span>© 2025 The ColoClothes</span><span>Wear what feels like you.</span></div></footer>;
}

export function ProductArt({ product, className = "" }: { product: Product; className?: string }) {
  const theme = product.collectionIds.includes("winter") ? "art-winter" : product.collectionIds.includes("summer") ? "art-summer" : "art-everyday";
  return <div className={`product-art ${theme} ${product.photo ? "product-photo-art" : ""} ${className}`} aria-label={`${product.name} image`} role="img">{product.photo ? <Image className="product-photo" src={product.photo} alt={product.name} fill sizes="(max-width: 680px) 48vw, (max-width: 920px) 46vw, 24vw" loading={className === "detail-art" ? "eager" : "lazy"} /> : <><span>{product.images[0] ?? "✳"}</span><i className="art-spark art-spark-one">✳</i><i className="art-spark art-spark-two">✦</i><b>{product.categoryId === "home" ? "made for home" : "made for living"}</b></>}</div>;
}

function ProductCard({ product }: { product: Product }) {
  const { add } = useStore();
  const [added, setAdded] = useState(false);
  function addItem(event: FormEvent) {
    event.preventDefault();
    event.stopPropagation();
    if (!product.available) return;
    add(product.id);
    setAdded(true);
    window.setTimeout(() => setAdded(false), 1600);
  }
  return <article className="product-card">
    <Link href={`/products/${product.slug}`} className="product-image-link" aria-label={`View ${product.name}`}><ProductArt product={product} className="product-card-art" />{product.originalPrice && <span className="product-badge">A little less</span>}{!product.available && <span className="product-badge sold-out-badge">Sold out</span>}<span className="quick-view">View details <span>↗</span></span></Link>
    <div className="product-card-info"><div><Link href={`/products/${product.slug}`} className="product-name">{product.name}</Link><span className="product-category">{getCategory(product.categoryId)?.name}</span></div><span className="product-price">{formatPrice(product.price)}</span></div>
    <button className="quick-add" disabled={!product.available} onClick={addItem}>{added ? "Added to your bag ✓" : product.available ? "Add to bag +" : "Currently unavailable"}</button>
  </article>;
}

export function ProductGrid({ items }: { items: Product[] }) {
  if (!items.length) return <div className="empty-results"><span>✳</span><h3>No pieces found just yet</h3><p>Try adjusting your filters or search for something else.</p></div>;
  return <div className="product-grid">{items.map((product) => <ProductCard key={product.id} product={product} />)}</div>;
}

export function ProductBrowser({ initialItems, initialCategory = "all", title = "Shop all", subtitle = "Thoughtful everyday pieces for men, women and children." }: { initialItems: Product[]; initialCategory?: string; title?: string; subtitle?: string }) {
  const [search, setSearch] = useState("");
  const [category, setCategory] = useState(initialCategory);
  const [minPrice, setMinPrice] = useState("");
  const [maxPrice, setMaxPrice] = useState("");
  const [availability, setAvailability] = useState("all");
  const [sort, setSort] = useState("newest");
  const shown = useMemo(() => {
    const query = search.trim().toLowerCase();
    return initialItems.filter((product) => (!query || `${product.name} ${product.description} ${getCategory(product.categoryId)?.name ?? ""}`.toLowerCase().includes(query))
      && (category === "all" || product.categoryId === category)
      && (!minPrice || product.price >= Number(minPrice))
      && (!maxPrice || product.price <= Number(maxPrice))
      && (availability === "all" || (availability === "available" ? product.available : !product.available)))
      .sort((a, b) => sort === "price-asc" ? a.price - b.price : sort === "price-desc" ? b.price - a.price : sort === "name" ? a.name.localeCompare(b.name) : b.createdAt.localeCompare(a.createdAt));
  }, [initialItems, search, category, minPrice, maxPrice, availability, sort]);
  function clearFilters() { setSearch(""); setCategory("all"); setMinPrice(""); setMaxPrice(""); setAvailability("all"); setSort("newest"); }
  const hasFilters = search || category !== "all" || minPrice || maxPrice || availability !== "all";
  return <main className="page-main catalog-page"><section className="catalog-intro"><p className="eyebrow">THE COLOCLOTHES EDIT</p><h1>{title}</h1><p>{subtitle}</p></section>
    <section className="catalog-controls" aria-label="Filter and sort products"><label className="search-field"><span>⌕</span><input aria-label="Search products" placeholder="Search the collection" value={search} onChange={(event) => setSearch(event.target.value)} /></label>
      <label><span className="sr-only">Category</span><select aria-label="Category" value={category} onChange={(event) => setCategory(event.target.value)}><option value="all">All categories</option>{categories.map((item) => <option key={item.id} value={item.id}>{item.name}</option>)}</select></label>
      <label className="price-filter"><span className="sr-only">Minimum price</span><input type="number" min="0" placeholder="Min $" value={minPrice} onChange={(event) => setMinPrice(event.target.value)} /><span>—</span><span className="sr-only">Maximum price</span><input type="number" min="0" placeholder="Max $" value={maxPrice} onChange={(event) => setMaxPrice(event.target.value)} /></label>
      <label><span className="sr-only">Availability</span><select aria-label="Availability" value={availability} onChange={(event) => setAvailability(event.target.value)}><option value="all">Any availability</option><option value="available">In stock</option><option value="unavailable">Sold out</option></select></label>
      <label><span className="sr-only">Sort products</span><select aria-label="Sort products" value={sort} onChange={(event) => setSort(event.target.value)}><option value="newest">Sort: Newest</option><option value="price-asc">Price: low to high</option><option value="price-desc">Price: high to low</option><option value="name">Name: A to Z</option></select></label>
    </section>
    <div className="results-line"><span>{shown.length} {shown.length === 1 ? "thoughtful find" : "thoughtful finds"}</span>{hasFilters && <button onClick={clearFilters}>Clear filters <span>×</span></button>}</div>
    <ProductGrid items={shown} />
  </main>;
}

export function ProductDetail({ product }: { product: Product }) {
  const { add } = useStore();
  const [quantity, setQuantity] = useState(1);
  const [feedback, setFeedback] = useState("");
  const category = getCategory(product.categoryId);
  const collection = collections.find((item) => product.collectionIds.includes(item.id));
  return <main className="page-main detail-page"><div className="breadcrumbs"><Link href="/">Home</Link><span>/</span><Link href={collection ? `/collections/${collection.slug}` : "/products"}>{collection?.name ?? "Shop all"}</Link><span>/</span><span>{product.name}</span></div>
    <div className="detail-layout"><ProductArt product={product} className="detail-art" /><section className="detail-copy"><p className="eyebrow">{category?.name} · {collection?.name}</p><h1>{product.name}</h1><div className="detail-price">{formatPrice(product.price)} {product.originalPrice && <del>{formatPrice(product.originalPrice)}</del>}</div><p className="detail-description">{product.description}</p><p className={`stock-note ${product.available ? "in-stock" : "out-stock"}`}><span>●</span> {product.available ? `In stock · ${product.stock} ready to ship` : "Currently sold out"}</p>
      {product.available && <div className="detail-buy"><label htmlFor="product-quantity">Quantity</label><div className="quantity-control"><button aria-label="Decrease quantity" onClick={() => setQuantity((value) => Math.max(1, value - 1))}>−</button><input id="product-quantity" aria-label="Quantity" type="number" min="1" max={product.stock} value={quantity} onChange={(event) => setQuantity(Math.max(1, Math.min(product.stock, Number(event.target.value) || 1)))} /><button aria-label="Increase quantity" onClick={() => setQuantity((value) => Math.min(product.stock, value + 1))}>+</button></div><button className="button button-dark add-detail-button" onClick={() => { add(product.id, quantity); setFeedback(`${product.name} added to your bag.`); }}>Add to bag · {formatPrice(product.price * quantity)}</button></div>}
      {feedback && <p className="success-message" role="status">{feedback}</p>}
      <div className="detail-accordions"><details open><summary>A little more about it</summary><p>{product.description}</p>{product.attributes && <dl>{Object.entries(product.attributes).map(([key, value]) => <div key={key}><dt>{key}</dt><dd>{value}</dd></div>)}</dl>}</details><details><summary>Shipping, simply</summary><p>Complimentary standard shipping on orders over $100. All shipping details are part of checkout.</p></details></div>
      <Link className="text-link" href={collection ? `/collections/${collection.slug}` : "/products"}>← Back to {collection?.name ?? "all products"}</Link>
    </section></div>
  </main>;
}

export function CartPage() {
  const { cart, hydrated, setQuantity, remove } = useStore();
  const lines = cart.map((line) => ({ ...line, product: getProductById(line.productId) })).filter((line) => line.product);
  const subtotal = lines.reduce((sum, line) => sum + line.product!.price * line.quantity, 0);
  if (!hydrated) return <main className="page-main"><div className="loading-state">Opening your bag…</div></main>;
  return <main className="page-main cart-page"><div className="catalog-intro"><p className="eyebrow">YOUR COLOCLOTHES PICKS</p><h1>Your bag<span className="brand-period">.</span></h1><p>Good choices. We saved them here for you.</p></div>
    {!lines.length ? <div className="empty-cart"><div className="empty-bag-icon">♧</div><h2>Your bag is taking a little breather</h2><p>Find something thoughtful for your day, and it will be waiting here.</p><Link className="button button-dark" href="/products">Explore everything <span>↗</span></Link></div> : <div className="cart-layout"><section className="cart-lines">{lines.map(({ product, quantity }) => <article className="cart-line" key={product!.id}><Link href={`/products/${product!.slug}`}><ProductArt product={product!} className="cart-line-art" /></Link><div className="cart-line-copy"><Link href={`/products/${product!.slug}`} className="product-name">{product!.name}</Link><span>{getCategory(product!.categoryId)?.name}</span><button className="remove-link" onClick={() => remove(product!.id)}>Remove</button></div><div className="cart-line-qty"><div className="quantity-control"><button aria-label={`Decrease ${product!.name} quantity`} onClick={() => setQuantity(product!.id, quantity - 1)}>−</button><input aria-label={`${product!.name} quantity`} type="number" min="1" max={product!.stock} value={quantity} onChange={(event) => setQuantity(product!.id, Number(event.target.value))} /><button aria-label={`Increase ${product!.name} quantity`} onClick={() => setQuantity(product!.id, quantity + 1)}>+</button></div><strong>{formatPrice(product!.price * quantity)}</strong></div></article>)}</section>
      <aside className="order-summary"><h2>Order summary</h2><div className="summary-row"><span>Subtotal</span><span>{formatPrice(subtotal)}</span></div><div className="summary-row"><span>Shipping</span><span>{subtotal >= 100 ? "On us" : "Calculated at checkout"}</span></div><p className="shipping-note">{subtotal >= 100 ? "You've unlocked complimentary shipping ✳" : `You're ${formatPrice(100 - subtotal)} away from complimentary shipping.`}</p><div className="summary-total"><span>Estimated total</span><strong>{formatPrice(subtotal)}</strong></div><Link className="button button-dark checkout-link" href="/checkout">Continue to checkout <span>→</span></Link><p className="demo-note">Orders are saved in this browser. No payment is collected.</p></aside></div>}
  </main>;
}

export function LoginForm({ returnTo = "/orders" }: { returnTo?: string }) {
  const router = useRouter();
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault(); setError(""); setBusy(true);
    const form = new FormData(event.currentTarget);
    try {
      const response = await fetch("/api/auth/login", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ email: form.get("email"), password: form.get("password") }) });
      const result = await response.json() as { error?: string };
      if (!response.ok) { setError(result.error ?? "We couldn't sign you in. Please try again."); setBusy(false); return; }
      router.push(returnTo.startsWith("/") && !returnTo.startsWith("//") ? returnTo : "/orders");
      router.refresh();
    } catch { setError("We couldn't connect. Please try again."); setBusy(false); }
  }
  return <form className="auth-form" onSubmit={submit}><label htmlFor="login-email">Email address</label><input id="login-email" name="email" type="email" autoComplete="email" required placeholder="you@example.com" /><label htmlFor="login-password">Password</label><input id="login-password" name="password" type="password" autoComplete="current-password" required placeholder="Your password" />{error && <p role="alert" className="error-message">{error}</p>}<button className="button button-dark" disabled={busy}>{busy ? "Signing you in…" : "Sign in"}<span>→</span></button></form>;
}

export function CheckoutForm({ user }: { user: DemoUser }) {
  const router = useRouter();
  const { cart, hydrated, clear } = useStore();
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const lines = cart.map((line) => ({ ...line, product: getProductById(line.productId) })).filter((line) => line.product);
  const total = lines.reduce((sum, line) => sum + line.product!.price * line.quantity, 0);
  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault(); if (busy) return;
    const form = event.currentTarget;
    if (!form.reportValidity() || !lines.length) return;
    setBusy(true); setError("");
    const formData = new FormData(form);
    const values: Shipping = {
      fullName: String(formData.get("fullName") ?? ""),
      email: String(formData.get("email") ?? ""),
      phone: String(formData.get("phone") ?? ""),
      address: String(formData.get("address") ?? ""),
      city: String(formData.get("city") ?? ""),
      state: String(formData.get("state") ?? ""),
      postalCode: String(formData.get("postalCode") ?? ""),
      country: String(formData.get("country") ?? ""),
    };
    try {
      const response = await fetch("/api/orders", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ shipping: values, items: lines.map(({ product, quantity }) => ({ productId: product!.id, quantity })) }) });
      const result = await response.json() as { error?: string; order?: DemoOrder };
      if (!response.ok || !result.order) { setError(result.error ?? "We couldn't place your order. Please try again."); setBusy(false); return; }
      saveOrder(result.order);
      clear();
      router.push(`/order-success/${result.order.id}`);
    } catch { setError("We couldn't connect. Please try again."); setBusy(false); }
  }
  if (!hydrated) return <div className="loading-state">Preparing your checkout…</div>;
  if (!lines.length) return <div className="empty-cart"><h2>Your bag is empty</h2><p>Add something lovely before heading to checkout.</p><Link className="button button-dark" href="/products">Find your next favorite</Link></div>;
  const fields: Array<[keyof Shipping, string, string, string?]> = [["fullName", "Full name", "name"], ["email", "Email address", "email"], ["phone", "Phone number", "tel"], ["address", "Street address", "street-address"], ["city", "City", "address-level2"], ["state", "State / province", "address-level1"], ["postalCode", "Postal code", "postal-code"], ["country", "Country", "country-name"]];
  return <div className="checkout-layout"><form className="checkout-form" onSubmit={submit}><section><p className="eyebrow">01 — THE DELIVERY</p><h2>Where should we send it?</h2><div className="form-grid">{fields.map(([name, label, autocomplete]) => <label className={name === "address" || name === "fullName" ? "wide-field" : ""} key={name}>{label}<input name={name} type={name === "email" ? "email" : name === "phone" ? "tel" : "text"} autoComplete={autocomplete} defaultValue={name === "email" ? user.email : name === "fullName" ? user.name : ""} required /></label>)}</div></section><section className="payment-section"><p className="eyebrow">02 — THE PAYMENT</p><h2>Simple and pretend.</h2><div className="demo-payment"><span className="radio-dot" /><span><strong>Simulated payment — no real charge</strong><small>No payment details are collected.</small></span><span className="payment-mark">✳</span></div></section>{error && <p className="error-message" role="alert">{error}</p>}<button className="button button-dark place-order-button" disabled={busy}>{busy ? "Placing your order…" : `Place order · ${formatPrice(total)}`}<span>→</span></button></form>
    <aside className="order-summary checkout-summary"><h2>Your picks</h2>{lines.map(({ product, quantity }) => <div className="checkout-mini-line" key={product!.id}><ProductArt product={product!} className="checkout-mini-art" /><div><strong>{product!.name}</strong><span>Qty {quantity}</span></div><span>{formatPrice(product!.price * quantity)}</span></div>)}<div className="summary-row"><span>Shipping</span><span>{total >= 100 ? "On us" : "Shipping not charged"}</span></div><div className="summary-total"><span>Total</span><strong>{formatPrice(total)}</strong></div><p className="demo-note">Your order is stored in this browser only. No charge will be made.</p></aside></div>;
}

export function OrdersList({ user }: { user: DemoUser }) {
  const orders = useSyncExternalStore(subscribeOrders, getOrdersSnapshot, () => EMPTY_ORDERS).filter((order) => order.userEmail === user.email);
  return <main className="page-main orders-page"><div className="catalog-intro"><p className="eyebrow">YOUR COLOCLOTHES ACCOUNT</p><h1>Your orders<span className="brand-period">.</span></h1><p>Hi {user.name.split(" ")[0]}, here&apos;s what you&apos;ve been up to.</p></div>{!orders.length ? <div className="empty-cart"><div className="empty-bag-icon">✳</div><h2>No orders here yet</h2><p>Your next favorite is just around the corner.</p><Link className="button button-dark" href="/products">Explore the shop <span>→</span></Link></div> : <div className="order-list">{orders.map((order) => <Link className="order-card" href={`/orders/${order.id}`} key={order.id}><span className="order-card-icon">✳</span><div><span className="order-kicker">ORDER {order.id}</span><h2>{order.items.map((item) => item.name).join(", ")}</h2><span>{new Date(order.createdAt).toLocaleDateString("en-US", { month: "long", day: "numeric", year: "numeric" })} · {order.status}</span></div><strong>{formatPrice(order.subtotal)}</strong><span className="order-arrow">↗</span></Link>)}</div>}<p className="storage-disclaimer">Orders are saved locally in this browser and aren&apos;t shared between devices.</p></main>;
}

export function OrderDetail({ orderId, user, success = false }: { orderId: string; user: DemoUser; success?: boolean }) {
  const order = useSyncExternalStore(subscribeOrders, getOrdersSnapshot, () => EMPTY_ORDERS).find((item) => item.id === orderId && item.userEmail === user.email) ?? null;
  if (!order) return <main className="page-main order-detail-page"><div className="empty-cart"><h1>{success ? "Your order is on its way." : "We couldn't find that order."}</h1><p>{success ? "Your order details will appear here in a moment." : "This order may have been placed in a different browser."}</p><Link className="button button-dark" href="/orders">View your orders</Link></div></main>;
  return <main className="page-main order-detail-page">{success && <div className="success-hero"><span>✳</span><p className="eyebrow">WELL, THIS IS EXCITING</p><h1>It&apos;s official. Good things are coming.</h1><p>Thanks, {user.name.split(" ")[0]}. Your order is confirmed.</p></div>}<div className="order-detail-heading"><p className="eyebrow">ORDER {order.id}</p><h1>{success ? "Order details" : "A little look back."}</h1><p>Placed {new Date(order.createdAt).toLocaleDateString("en-US", { month: "long", day: "numeric", year: "numeric" })} · {order.status}</p></div><div className="order-detail-layout"><section className="order-detail-items">{order.items.map((item) => { const product = getProductById(item.productId); return <div className="cart-line" key={item.productId}>{product ? <ProductArt product={product} className="cart-line-art" /> : <div className="cart-line-art">✳</div>}<div className="cart-line-copy"><strong>{item.name}</strong><span>Quantity {item.quantity}</span></div><strong>{formatPrice(item.price * item.quantity)}</strong></div>; })}<div className="summary-total"><span>Order total</span><strong>{formatPrice(order.subtotal)}</strong></div></section><aside className="order-summary"><h2>Shipping details</h2><p>{order.shipping.fullName}<br />{order.shipping.address}<br />{order.shipping.city}, {order.shipping.state} {order.shipping.postalCode}<br />{order.shipping.country}</p><p>{order.shipping.email}<br />{order.shipping.phone}</p><p className="demo-note">No payment was collected.</p></aside></div><div className="order-bottom-links"><Link className="text-link" href="/orders">← All orders</Link><Link className="text-link" href="/products">Keep exploring ↗</Link></div></main>;
}
