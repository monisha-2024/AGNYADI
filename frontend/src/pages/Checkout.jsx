
import { useState } from "react";
import { useNavigate, Link } from "react-router-dom";
import { useCart } from "../context/CartContext";
import { placeOrder } from "../services/orderService";
import { MapPin, Phone, Wallet, ShieldCheck, ShoppingBag } from "lucide-react";
import "./Checkout.css";

export default function Checkout() {
  const { cart, totalAmount, clearCart } = useCart();
  const navigate = useNavigate();

  const [form, setForm] = useState({
    delivery_address: "",
    phone: "",
  });

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const handleChange = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");

    if (!cart.length) {
      setError("Your cart is empty.");
      return;
    }


    setLoading(true);

    try {
     const orderData = {
  delivery_address: form.delivery_address,
  phone: form.phone,
  items: cart.map((item) => ({
    ...(item.type === "menu_item"
      ? { menu_item: item.id }
      : { product: item.id }),
    quantity: item.quantity,
  })),
};

      const result = await placeOrder(orderData);

      clearCart();

      navigate("/order-success", {
        state: { order: result },
      });
    } catch (err) {
      setError(
        err.response?.data
          ? JSON.stringify(err.response.data)
          : "Unable to place your order. Please login and try again."
      );
    } finally {
      setLoading(false);
    }
  };

  if (!cart.length) {
    return (
      <main className="checkout-empty">
        <ShoppingBag size={48} color="#d6b77a" />
        <h1>Your cart is empty</h1>
        <p>Add something delicious before proceeding to checkout.</p>
        <Link to="/products">Continue shopping</Link>
      </main>
    );
  }

  return (
    <main className="checkout-page">
      <div className="checkout-container">

        {/* HEADER */}
        <header className="checkout-header">
          <div className="checkout-eyebrow">
            AGNYADI / ORDER PROCESS
          </div>

          <h1>
            Complete your <span>order.</span>
          </h1>

          <p>
            Just a few details and your order will be on its way.
          </p>
        </header>

        <div className="checkout-layout">

          {/* DELIVERY FORM */}
          <section className="checkout-panel">
            <h2>Delivery Information</h2>
            <p className="checkout-subtitle">
              Where should we deliver your order?
            </p>

            <form onSubmit={handleSubmit}>
              <div className="checkout-field">
                <label>
                  <MapPin
                    size={14}
                    style={{ display: "inline", marginRight: 7 }}
                  />
                  Complete Delivery Address
                </label>

                <textarea
                  name="delivery_address"
                  value={form.delivery_address}
                  onChange={handleChange}
                  required
                  rows="4"
                  placeholder="House number, street, area, city, pincode..."
                />
              </div>

              <div className="checkout-field">
                <label>
                  <Phone
                    size={14}
                    style={{ display: "inline", marginRight: 7 }}
                  />
                  Contact Number
                </label>

                <input
                  type="tel"
                  name="phone"
                  value={form.phone}
                  onChange={handleChange}
                  required
                  pattern="[0-9]{10}"
                  maxLength="10"
                  inputMode="numeric"
                  placeholder="Enter your 10-digit mobile number"
                />
              </div>

              <div className="checkout-payment">
                <div className="checkout-payment-icon">
                  <Wallet size={22} />
                </div>

                <div>
                  <strong>Cash on Delivery</strong>
                  <p>Pay when your order reaches you.</p>
                </div>
              </div>

              {error && (
                <div className="checkout-error">
                  {error}
                </div>
              )}

              <button
                type="submit"
                disabled={loading}
                className="checkout-submit"
              >
                {loading ? "PLACING YOUR ORDER..." : "PLACE ORDER"}
              </button>
            </form>
          </section>

          {/* ORDER SUMMARY */}
          <aside className="checkout-panel checkout-summary">
            <div className="checkout-summary-title">
              <h2>Order Summary</h2>
              <span>{cart.length} ITEMS</span>
            </div>

            {cart.map((item) => (
              <div
                key={`${item.type}-${item.id}`}
                className="checkout-item"
              >
                <div>
                  <p className="checkout-item-name">
                    {item.name}
                  </p>

                  <p className="checkout-item-quantity">
                    Quantity: {item.quantity}
                  </p>
                </div>

                <span className="checkout-item-price">
                  ₹
                  {(
                    Number(item.price) * item.quantity
                  ).toFixed(2)}
                </span>
              </div>
            ))}

            <div className="checkout-total">
              <span>Total Amount</span>

              <strong>
                ₹{Number(totalAmount).toFixed(2)}
              </strong>
            </div>

            <div className="checkout-secure">
              <ShieldCheck
                size={17}
                style={{
                  display: "inline",
                  verticalAlign: "middle",
                  marginRight: 6,
                  color: "#d6b77a",
                }}
              />
              Your order details are securely processed.
            </div>
          </aside>

        </div>
      </div>
    </main>
  );
}
