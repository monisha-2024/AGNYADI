
import { Link, useNavigate } from "react-router-dom";
import { useCart } from "../context/CartContext";
import {
  ShoppingBag,
  Trash2,
  Plus,
  Minus,
  ArrowLeft,
  ArrowRight,
  ShieldCheck,
} from "lucide-react";

import "./Cart.css";

export default function Cart() {
  const navigate = useNavigate();

  const {
    cart,
    updateQuantity,
    removeFromCart,
    totalAmount,
  } = useCart();

  const deliveryFee =
    totalAmount >= 2000 || totalAmount === 0 ? 0 : 49;

  const grandTotal = totalAmount + deliveryFee;

  const totalItems = cart.reduce(
    (total, item) => total + item.quantity,
    0
  );

  if (cart.length === 0) {
    return (
      <main className="ag-cart">
        <div className="ag-cart-empty">
          <div>
            <div className="ag-cart-empty-icon">
              <ShoppingBag size={37} />
            </div>

            <p className="ag-cart-eyebrow">
              AGNYADI COLLECTION
            </p>

            <h1>
              Your cart is empty<span>.</span>
            </h1>

            <p>
              Discover something special at AGNYADI
            </p>

            <Link to="/products" className="ag-cart-explore">
              Explore Products
              <ArrowRight size={17} />
            </Link>
          </div>
        </div>
      </main>
    );
  }

  return (
    <main className="ag-cart">
      <div className="ag-cart-container">

        <Link to="/products" className="ag-cart-back">
          <ArrowLeft size={16} />
          Continue Shopping
        </Link>

        <header className="ag-cart-header">
          <p className="ag-cart-eyebrow">
            YOUR SELECTION
          </p>

          <h1>
            Shopping Cart<span>.</span>
          </h1>

          <p>
            {totalItems} {totalItems === 1 ? "item" : "items"} in your collection
          </p>
        </header>

        <div className="ag-cart-layout">

          {/* CART ITEMS */}
          <section className="ag-cart-items">
            {cart.map((item) => {
              const maximumReached =
                item.type === "product" &&
                item.quantity >= item.stock;

              return (
                <article
                  className="ag-cart-item"
                  key={`${item.type}-${item.id}`}
                >
                  <div className="ag-cart-item-image">
                    {item.image ? (
                      <img src={item.image} alt={item.name} />
                    ) : (
                      <div className="ag-cart-no-image">
                        No Image Available
                      </div>
                    )}
                  </div>

                  <div className="ag-cart-item-content">

                    <div>
                      <p className="ag-cart-item-category">
                        {item.category_name || "AGNYADI COLLECTION"}
                      </p>

                      <h2>{item.name}</h2>

                      <p className="ag-cart-unit-price">
                        ₹{Number(item.price).toFixed(2)} per item
                      </p>
                    </div>

                    <div className="ag-cart-item-bottom">

                      <div className="ag-cart-quantity">
                        <button
                          onClick={() =>
                            updateQuantity(
                              item.id,
                              item.type,
                              item.quantity - 1
                            )
                          }
                          disabled={item.quantity <= 1}
                          aria-label="Decrease quantity"
                        >
                          <Minus size={14} />
                        </button>

                        <span>{item.quantity}</span>

                        <button
                          onClick={() =>
                            updateQuantity(
                              item.id,
                              item.type,
                              item.quantity + 1
                            )
                          }
                          disabled={maximumReached}
                          aria-label="Increase quantity"
                        >
                          <Plus size={14} />
                        </button>
                      </div>

                      <div className="ag-cart-item-actions">
                        <strong className="ag-cart-line-total">
                          ₹
                          {(Number(item.price) * item.quantity).toFixed(2)}
                        </strong>

                        <button
                          className="ag-cart-remove"
                          onClick={() =>
                            removeFromCart(item.id, item.type)
                          }
                          aria-label={`Remove ${item.name}`}
                        >
                          <Trash2 size={18} />
                        </button>
                      </div>

                    </div>
                  </div>
                </article>
              );
            })}
          </section>

          {/* ORDER SUMMARY */}
          <aside className="ag-cart-summary">
            <h2>Order Summary</h2>

            <div className="ag-cart-summary-row">
              <span>Subtotal ({totalItems} items)</span>
              <strong>₹{totalAmount.toFixed(2)}</strong>
            </div>

            <div className="ag-cart-summary-row">
              <span>Delivery Fee</span>
              <strong>
                {deliveryFee === 0 ? "FREE" : `₹${deliveryFee.toFixed(2)}`}
              </strong>
            </div>

            <div className="ag-cart-summary-divider" />

            <div className="ag-cart-grand-total">
              <span>Total Amount</span>
              <strong>₹{grandTotal.toFixed(2)}</strong>
            </div>

            <button
              className="ag-cart-checkout"
              onClick={() => navigate("/checkout")}
            >
              Proceed to Checkout
              <ArrowRight size={17} />
            </button>

            <div className="ag-cart-security">
              <ShieldCheck size={16} color="#d6b77a" />
              Secure order processing
            </div>

            <p className="ag-cart-payment">
              Payment method: Cash on Delivery
            </p>
          </aside>

        </div>
      </div>
    </main>
  );
}
