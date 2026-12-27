
import { useEffect, useState } from "react";
import { useNavigate, Link } from "react-router-dom";
import API from "../services/api";
import { getMyOrders } from "../services/orderService";
import { User, Package, MapPin, LogOut, ArrowLeft } from "lucide-react";
import "./Account.css";

export default function Account() {
  const navigate = useNavigate();

  const [profile, setProfile] = useState(null);
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    const token = localStorage.getItem("access_token");

    if (!token) {
      navigate("/login");
      return;
    }

    const loadAccount = async () => {
      try {
        const [profileResponse, orderResponse] = await Promise.all([
          API.get("accounts/profile/"),
          getMyOrders(),
        ]);

        setProfile(profileResponse.data);
        setOrders(Array.isArray(orderResponse) ? orderResponse : orderResponse.results || []);
      } catch (err) {
        setError("Unable to load your account. Please sign in again.");
      } finally {
        setLoading(false);
      }
    };

    loadAccount();
  }, [navigate]);

  const handleLogout = () => {
    localStorage.removeItem("access_token");
    localStorage.removeItem("refresh_token");
    navigate("/login");
  };

  if (loading) {
    return <div className="account-message">Loading your account...</div>;
  }

  if (error) {
    return (
      <div className="account-message">
        {error}
        <br />
        <button onClick={handleLogout}>Sign in again</button>
      </div>
    );
  }

  return (
    <main className="account-page">
      <header className="account-header">
        <Link to="/" className="account-brand">AGNYADI<span>.</span></Link>
        <button className="account-logout" onClick={handleLogout}>
          <LogOut size={17} /> Sign Out
        </button>
      </header>

      <section className="account-container">
        <Link to="/home" className="account-back">
          <ArrowLeft size={16} /> Back to shopping
        </Link>

        <div className="account-welcome">
          <p>YOUR PERSONAL SPACE</p>
          <h1>My Account<span>.</span></h1>
          <span>Welcome back, {profile?.username}.</span>
        </div>

        <div className="account-profile-card">
          <div className="account-icon"><User size={25} /></div>
          <div>
            <h2>{profile?.username}</h2>
            <p>{profile?.email}</p>
            <small>AGNYADI Member</small>
          </div>
        </div>

        <div className="account-section-heading">
          <div>
            <p>YOUR PURCHASES</p>
            <h2>Order History</h2>
          </div>
          <span>{orders.length} Orders</span>
        </div>

        {orders.length === 0 ? (
          <div className="account-empty">
            <Package size={35} />
            <h3>No orders yet</h3>
            <p>Your purchases will appear here.</p>
            <Link to="/products">Explore Products</Link>
          </div>
        ) : (
          <div className="account-orders">
            {orders.map((order) => (
              <article className="account-order-card" key={order.id}>
                <div className="account-order-top">
                  <div>
                    <small>ORDER #{order.id}</small>
                    <h3>₹{Number(order.total_amount).toFixed(2)}</h3>
                  </div>
                  <span className={`order-status ${order.status}`}>
                    {order.status}
                  </span>
                </div>

                <div className="account-order-details">
                  <p>
                    <Package size={15} />
                    {order.items?.length || 0} items
                  </p>
                  <p>
                    <MapPin size={15} />
                    {order.delivery_address}
                  </p>
                </div>

                <small className="account-order-date">
                  {order.created_at
                    ? new Date(order.created_at).toLocaleDateString()
                    : ""}
                </small>
              </article>
            ))}
          </div>
        )}
      </section>
    </main>
  );
}
