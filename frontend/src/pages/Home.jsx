import "../styles/home.css";
import {
  ArrowRight,
  Search,
  ShoppingBag,
  Menu,
  Sparkles,
  Utensils,
  Smartphone,
  Watch,
  Shirt,
  House,
  ChevronRight,
} from "lucide-react";

import { motion } from "framer-motion";

export default function Home() {
  const categories = [
    { name: "Fashion", icon: Shirt, count: "Explore styles" },
    { name: "Electronics", icon: Smartphone, count: "Latest technology" },
    { name: "Watches", icon: Watch, count: "Timeless elegance" },
    { name: "Home & Living", icon: House, count: "Beautiful spaces" },
    { name: "Restaurants", icon: Utensils, count: "Discover flavours" },
  ];

  const products = [
    {
      name: "Signature Timepiece",
      category: "ACCESSORIES",
      price: "₹4,999",
      image: "https://images.unsplash.com/photo-1523275335684-37898b6baf30?w=700",
    },
    {
      name: "Minimal Everyday Bag",
      category: "FASHION",
      price: "₹2,499",
      image: "https://images.unsplash.com/photo-1548036328-c9fa89d128fa?w=700",
    },
    {
      name: "Modern Headphones",
      category: "ELECTRONICS",
      price: "₹3,799",
      image: "https://images.unsplash.com/photo-1505740420928-5e560c06d30e?w=700",
    },
  ];

  return (
    <div className="website">
      <header className="navbar">
        <a href="/" className="brand">
          <span className="brand-symbol">A</span>
          <span>AGNYADI<small>THE WORLD, DISCOVERED</small></span>
        </a>

        <nav className="nav-links">
          <a href="/">Home</a>
          <a href="/products">Categories</a>
          <a href="/products">Discover</a>
          <a href="/restaurants">Restaurants</a>
        </nav>

       
<div className="nav-actions">
  <a href="/cart" aria-label="Shopping cart">
    <ShoppingBag />
  </a>

  <a href="/login" className="login-button">
  Buyer Login
</a>

<a href="/secure-admin" className="login-button admin-login-button">
  Admin Login
</a>

  <button className="mobile-menu" aria-label="Menu">
    <Menu />
  </button>
</div>

      </header>

      <main>
        <section className="hero" id="home">
          <div className="hero-background" />
          <div className="hero-content">
            <div className="hero-label"><span /> YOUR WORLD YOUR CHOICES</div>

            <motion.h1 initial={{ opacity: 0, y: 35 }}
              animate={{ opacity: 1, y: 0 }}>
              Discover<br /><span>More</span> Experience<br />Everything
            </motion.h1>

            <p>
              From everyday essentials to extraordinary finds,
              explore a world of products, experiences and flavours
              — all in one destination.
            </p>

            <div className="hero-buttons">
              <a href="/products" className="primary-button">
                Explore Marketplace <ArrowRight size={18} />
              </a>
              <a href="/products" className="secondary-button">Discover More</a>
            </div>

            <div className="hero-bottom">
              <span>01 / 04</span>
              <span>AN ENTIRE WORLD, ONE DESTINATION</span>
            </div>
          </div>
          <div className="hero-side-text">AGNYADI · EST. 2026</div>
        </section>

        <section className="categories-section" id="categories">
          <div className="section-heading">
            <div>
              <span className="eyebrow">CURATED FOR EVERY YOU</span>
              <h2>Explore the <span>extraordinary.</span></h2>
            </div>
            <a href="/products" className="text-link">
              View all categories <ArrowRight size={16} />
            </a>
          </div>

          <div className="category-grid">
            {categories.map((category, index) => {
              const Icon = category.icon;
              return (
                <motion.a
                  href={category.name === "Restaurants" ? "/restaurants" : "/products"}
                  className="category-card"
                  key={category.name}
                  initial={{ opacity: 0, y: 25 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true }}
                  transition={{ delay: index * 0.1 }}
                >
                  <Icon size={25} strokeWidth={1.3} />
                  <div>
                    <h3>{category.name}</h3>
                    <p>{category.count}</p>
                  </div>
                  <ChevronRight className="category-arrow" size={18} />
                </motion.a>
              );
            })}
          </div>
        </section>

        <section className="products-section" id="products">
          <div className="section-heading">
            <div>
              <span className="eyebrow">THE AGNYADI EDIT</span>
              <h2>Find your next <span>favourite.</span></h2>
            </div>
            <a href="/products" className="text-link">
              Explore products <ArrowRight size={16} />
            </a>
          </div>

          <div className="product-grid">
            {products.map((product, index) => (
              <motion.article
                className="product-card"
                key={product.name}
                initial={{ opacity: 0, y: 30 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: index * 0.15 }}
              >
                <div className="product-image">
                  <img src={product.image} alt={product.name} />
                  <span className="product-tag">FEATURED</span>
                  <button aria-label={`View ${product.name}`}>
                    <ArrowRight size={19} />
                  </button>
                </div>
                <div className="product-info">
                  <span>{product.category}</span>
                  <h3>{product.name}</h3>
                  <p>{product.price}</p>
                </div>
              </motion.article>
            ))}
          </div>
        </section>

        <section className="restaurant-banner" id="restaurants">
          <div>
            <span className="eyebrow">A WORLD OF FLAVOUR</span>
            <h2>Good food.<br /><span>Great discoveries.</span></h2>
            <p>Explore restaurants, discover menus and bring your favourite flavours closer.</p>
            <a href="/restaurants" className="primary-button">
              Explore Restaurants <ArrowRight size={18} />
            </a>
          </div>
          <div className="restaurant-decoration">
            <Utensils size={110} strokeWidth={0.7} />
          </div>
        </section>
      </main>

      <footer className="footer">
        <a href="/" className="brand">
          <span className="brand-symbol">A</span>
          <span>AGNYADI<small>THE WORLD, DISCOVERED</small></span>
        </a>
        <p>© 2026 AGNYADI All rights reserved.</p>
        <span>DISCOVER MORE LIVE MORE</span>
      </footer>
    </div>
  );
}