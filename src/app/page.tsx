import Image from "next/image";
import Link from "next/link";
import { categories, products } from "@/lib/catalog";
import { ProductGrid } from "@/components/store";

const categoryPhotos: Record<string, string> = {
  women: "/images/fashion/campaign-editorial.jpg",
  men: "/images/fashion/look-tailoring.jpg",
};

export default function HomePage() {
  return <main>
    <section className="hero-section hero-fashion">
      <div className="hero-content">
        <span className="eyebrow"><span className="eyebrow-line" /> THE EVERYDAY EDIT</span>
        <h1>A wardrobe<br />that feels <em>like you.</em></h1>
        <p>Thoughtful pieces, easy to wear. Meet your new favorites, chosen to make getting dressed the best part of your day.</p>
        <div className="hero-actions">
          <Link className="button button-light" href="/products">Shop the collection <span aria-hidden="true">→</span></Link>
          <Link className="hero-secondary-link" href="/products?category=women">Discover the women&apos;s edit</Link>
        </div>
        <div className="hero-note"><span>✳</span> Easy layers. Enduring style. All you.</div>
      </div>
      <figure className="hero-art hero-photo">
        <Image className="hero-model-photo" src="/images/fashion/campaign-editorial.jpg" alt="Model wearing a polished blue everyday outfit" fill priority sizes="(max-width: 760px) 100vw, 54vw" />
        <figcaption className="hero-photo-caption"><span>THE COLOCLOTHES EDIT</span><span>Vol. 01 — Everyday</span></figcaption>
        <span className="hero-photo-seal" aria-hidden="true">STYLE<br />YOUR<br />OWN WAY</span>
      </figure>
      <div className="hero-bottom"><span>01 / THE COLOCLOTHES EDIT</span><span>NEW SEASON, SAME YOU ↓</span></div>
    </section>

    <section className="intro-strip">
      <span className="intro-asterisk">✳</span>
      <p>Good clothes. <em>Good days.</em> And a little more you in every outfit.</p>
      <span className="intro-asterisk">✳</span>
    </section>

    <section className="section collection-section" id="collections">
      <div className="section-heading"><div><span className="eyebrow">FIND YOUR FEEL</span><h2>A little something for every day.</h2></div><Link className="text-link" href="/products">Shop all <span>→</span></Link></div>
      <div className="collection-grid">
        {categories.map((category, index) => <Link className={`collection-card collection-${category.id} collection-fashion-card`} href={`/products?category=${category.id}`} key={category.id}>
          <div className="collection-art">
            {categoryPhotos[category.id]
              ? <Image className="collection-photo" src={categoryPhotos[category.id]} alt={`${category.name} fashion`} fill sizes="(max-width: 680px) 100vw, 33vw" />
              : <div className="child-category-art" aria-hidden="true"><span>✳</span><b>made for little days</b></div>}
            <span className="collection-photo-kicker">0{index + 1} — {category.name.toUpperCase()} EDIT</span>
            <i aria-hidden="true">↗</i>
          </div>
          <div className="collection-info"><div><h3>{category.name}</h3><p>{category.id === "child" ? "Comfortable little favorites for big everyday adventures." : category.id === "women" ? "Easy, considered pieces made to move with you, wherever the day goes." : "Modern layers and everyday essentials, thoughtfully put together."}</p></div><span className="collection-arrow" aria-hidden="true">↗</span></div>
        </Link>)}
      </div>
    </section>

    <section className="section featured-section">
      {categories.map((category) => <section className="home-category-section" id={`home-${category.id}`} key={category.id}>
        <div className="section-heading"><div><span className="eyebrow">THE {category.name.toUpperCase()} EDIT</span><h2>{category.id === "child" ? "Little favorites for big days." : `Made for ${category.name.toLowerCase()}.`}</h2></div><Link className="text-link" href={`/products?category=${category.id}`}>Shop {category.name} <span>→</span></Link></div>
        <ProductGrid items={products.filter((product) => product.categoryId === category.id).slice(0, 4)} />
      </section>)}
    </section>

    <section className="promise-section">
      <div className="promise-art"><span>✳</span><i>✦</i><b>made to<br />feel like you</b></div>
      <div className="promise-copy"><span className="eyebrow">A LITTLE MORE THOUGHT</span><h2>Getting dressed<br />should feel <em>good.</em></h2><p>Pieces that feel like you, fit into real life, and make the everyday a little more special. That&apos;s our kind of wardrobe.</p><Link className="text-link" href="/products">Find your new favorite <span>→</span></Link></div>
      <div className="promise-stats"><div><strong>01</strong><span>Easy-to-wear<br />everyday style</span></div><div><strong>02</strong><span>Thoughtful<br />little details</span></div><div><strong>03</strong><span>Made for<br />real life</span></div></div>
    </section>

    <section className="newsletter-section"><div className="newsletter-leaf">✳</div><span className="eyebrow">A NOTE FROM US</span><h2>Good things, <em>in your inbox.</em></h2><p>New arrivals, wardrobe notes, and a little inspiration for your everyday.</p><small>Just the good stuff. Unsubscribe whenever you like.</small></section>
  </main>;
}
