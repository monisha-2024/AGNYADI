
import { useEffect, useMemo, useState } from "react";
import {
  ShoppingBag,
  Search,
  SlidersHorizontal,
  Check,
  Package,
  X,
} from "lucide-react";

import { getProducts, getCategories } from "../services/productService";
import { useCart } from "../context/CartContext";
import "./Products.css";

export default function Products() {
  const [products, setProducts] = useState([]);
  const [categories, setCategories] = useState([]);
  const [selectedCategory, setSelectedCategory] = useState("All");
  const [search, setSearch] = useState("");
  const [sortBy, setSortBy] = useState("featured");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [addedProduct, setAddedProduct] = useState(null);

  const { addToCart } = useCart();

  useEffect(() => {
    let active = true;

    async function loadData() {
      try {
        setLoading(true);
        setError("");

        const [productData, categoryData] = await Promise.all([
          getProducts(),
          getCategories(),
        ]);

        if (active) {
          setProducts(Array.isArray(productData) ? productData : []);
          setCategories(Array.isArray(categoryData) ? categoryData : []);
        }
      } catch (err) {
        console.error("Products loading error:", err);
        if (active) {
          setError("Unable to load products. Please check the backend server.");
        }
      } finally {
        if (active) setLoading(false);
      }
    }

    loadData();

    return () => {
      active = false;
    };
  }, []);

  const handleAddToCart = (product) => {
    if (!product.is_available || product.stock <= 0) return;

    addToCart(product);
    setAddedProduct(product.id);

    window.setTimeout(() => {
      setAddedProduct((current) =>
        current === product.id ? null : current
      );
    }, 1800);
  };

  const filteredProducts = useMemo(() => {
    let result = products.filter((product) => {
      const matchesCategory =
        selectedCategory === "All" ||
        product.category === Number(selectedCategory);

      const searchText = search.trim().toLowerCase();

      const matchesSearch =
        product.name?.toLowerCase().includes(searchText) ||
        product.description?.toLowerCase().includes(searchText) ||
        product.category_name?.toLowerCase().includes(searchText);

      return matchesCategory && matchesSearch;
    });

    if (sortBy === "price-low") {
      result = [...result].sort(
        (a, b) => Number(a.price) - Number(b.price)
      );
    }

    if (sortBy === "price-high") {
      result = [...result].sort(
        (a, b) => Number(b.price) - Number(a.price)
      );
    }

    if (sortBy === "name") {
      result = [...result].sort((a, b) =>
        a.name.localeCompare(b.name)
      );
    }

    return result;
  }, [products, selectedCategory, search, sortBy]);

  return (
    <main className="ag-products">

      {/* HERO SECTION */}
      <section className="ag-hero">
        <div className="ag-container">

          <p className="ag-eyebrow">
            THE AGNYADI COLLECTION
          </p>

          <div className="ag-hero-grid">
            <h1>
              Discover the
              <span>extraordinary.</span>
            </h1>

            <div className="ag-hero-description">
              A considered collection of exceptional finds.
              Explore quality, character and style, all in one place.
            </div>
          </div>

        </div>
      </section>

      {/* PRODUCTS SECTION */}
      <section className="ag-collection">
        <div className="ag-container">

          <div className="ag-section-heading">
            <div>
              <p className="ag-eyebrow">
                EXPLORE OUR SELECTION
              </p>

              <h2>
                The Collection<span style={{ color: "#c8a96b" }}>.</span>
              </h2>
            </div>

            <p className="ag-count">
              {loading ? "LOADING..." : `${filteredProducts.length} ITEMS`}
            </p>
          </div>

          {/* SEARCH AND SORT */}
          <div className="ag-toolbar">

            <div className="ag-search">
              <Search size={18} />

              <input
                type="text"
                placeholder="Search products and collections..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
              />

              {search && (
                <button
                  onClick={() => setSearch("")}
                  style={{
                    border: 0,
                    background: "transparent",
                    color: "#c8a96b",
                    cursor: "pointer",
                  }}
                  aria-label="Clear search"
                >
                  <X size={17} />
                </button>
              )}
            </div>

            <div className="ag-sort">
              <SlidersHorizontal size={17} />

              <select
                value={sortBy}
                onChange={(e) => setSortBy(e.target.value)}
              >
                <option value="featured">Featured</option>
                <option value="price-low">Price: Low to High</option>
                <option value="price-high">Price: High to Low</option>
                <option value="name">Name: A to Z</option>
              </select>
            </div>

          </div>

          {/* CATEGORY FILTERS */}
          <div className="ag-categories">

            <button
              className={`ag-category ${
                selectedCategory === "All" ? "active" : ""
              }`}
              onClick={() => setSelectedCategory("All")}
            >
              All Products
            </button>

            {categories.map((category) => (
              <button
                key={category.id}
                className={`ag-category ${
                  selectedCategory === String(category.id) ? "active" : ""
                }`}
                onClick={() =>
                  setSelectedCategory(String(category.id))
                }
              >
                {category.name}
              </button>
            ))}

          </div>

          {/* LOADING */}
          {loading && (
            <div className="ag-state">
              Discovering the collection...
            </div>
          )}

          {/* ERROR */}
          {!loading && error && (
            <div className="ag-state">
              <p>{error}</p>

              <button
                className="ag-add-button"
                style={{ maxWidth: "180px", margin: "20px auto" }}
                onClick={() => window.location.reload()}
              >
                Try Again
              </button>
            </div>
          )}

          {/* PRODUCT GRID */}
          {!loading && !error && filteredProducts.length > 0 && (
            <div className="ag-grid">

              {filteredProducts.map((product) => {
                const outOfStock =
                  !product.is_available || product.stock <= 0;

                const wasAdded = addedProduct === product.id;

                return (
                  <article className="ag-card" key={product.id}>

                    <div className="ag-image">

                      {product.image ? (
                        <img
                          src={product.image}
                          alt={product.name}
                          loading="lazy"
                        />
                      ) : (
                        <div
                          style={{
                            height: "100%",
                            display: "flex",
                            flexDirection: "column",
                            justifyContent: "center",
                            alignItems: "center",
                            color: "#aaa49a",
                            gap: "10px",
                          }}
                        >
                          <Package size={32} />
                          <span>No Image Available</span>
                        </div>
                      )}

                      <span className="ag-tag">
                        {product.category_name || "Collection"}
                      </span>

                    </div>

                    <div className="ag-details">

                      <h3>{product.name}</h3>

                      <p className="ag-description">
                        {product.description}
                      </p>

                      <div className="ag-price-row">

                        <span className="ag-price">
                          ₹
                          {Number(product.price).toLocaleString("en-IN", {
                            minimumFractionDigits: 2,
                            maximumFractionDigits: 2,
                          })}
                        </span>

                        <span className="ag-stock">
                          {outOfStock
                            ? "Out of stock"
                            : `${product.stock} available`}
                        </span>

                      </div>

                      <button
                        className="ag-add-button"
                        disabled={outOfStock}
                        onClick={() => handleAddToCart(product)}
                      >
                        {outOfStock ? (
                          "Currently Unavailable"
                        ) : wasAdded ? (
                          <>
                            <Check
                              size={15}
                              style={{
                                display: "inline",
                                marginRight: "7px",
                                verticalAlign: "middle",
                              }}
                            />
                            Added to Cart
                          </>
                        ) : (
                          <>
                            <ShoppingBag
                              size={15}
                              style={{
                                display: "inline",
                                marginRight: "7px",
                                verticalAlign: "middle",
                              }}
                            />
                            Add to Cart
                          </>
                        )}
                      </button>

                    </div>
                  </article>
                );
              })}

            </div>
          )}

          {/* EMPTY RESULTS */}
          {!loading && !error && filteredProducts.length === 0 && (
            <div className="ag-state">
              <Search
                size={30}
                style={{ color: "#c8a96b", margin: "0 auto 15px" }}
              />

              <h3>No products found.</h3>

              <p style={{ marginTop: "10px" }}>
                Try another search or category.
              </p>

              <button
                className="ag-add-button"
                style={{ maxWidth: "180px", margin: "20px auto" }}
                onClick={() => {
                  setSearch("");
                  setSelectedCategory("All");
                }}
              >
                Clear Filters
              </button>
            </div>
          )}

        </div>
      </section>

      {/* BRAND FOOTER */}
      <section className="ag-bottom">
        <p
          style={{
            color: "#c8a96b",
            fontSize: "10px",
            letterSpacing: "5px",
            fontStyle: "normal",
          }}
        >
          AGNYADI
        </p>

        <p>
          Everything you want. All in one place.
        </p>
      </section>

    </main>
  );
}
