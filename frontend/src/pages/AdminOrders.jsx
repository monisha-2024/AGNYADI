
import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { ArrowLeft, RefreshCw, Search, ShoppingBag } from "lucide-react";
import adminAPI from "../services/adminAPI";

export default function AdminOrders() {
  const navigate = useNavigate();
  const [orders, setOrders] = useState([]);
  const [search, setSearch] = useState("");
  const [loading, setLoading] = useState(true);
  const [updating, setUpdating] = useState(null);
  const [error, setError] = useState("");

  const fetchOrders = async () => {
    try {
      setLoading(true);
      setError("");
      const response = await adminAPI.get("orders/admin/");
      setOrders(response.data);
    } catch (err) {
      if (err.response?.status === 401 || err.response?.status === 403) {
        navigate("/secure-admin");
      } else {
        setError("Unable to load orders. Please try again.");
      }
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (!localStorage.getItem("admin_access_token")) {
      navigate("/secure-admin");
      return;
    }
    fetchOrders();
  }, []);

  const updateStatus = async (id, status) => {
    try {
      setUpdating(id);
      await adminAPI.patch(`orders/admin/${id}/`, { status });
      await fetchOrders();
    } catch {
      alert("Unable to update order status.");
    } finally {
      setUpdating(null);
    }
  };

  const filteredOrders = orders.filter((order) =>
    `${order.id} ${order.customer_username || ""} ${order.status}`
      .toLowerCase()
      .includes(search.toLowerCase())
  );

  const styles = {
    page: {
      minHeight: "100vh",
      background: "#0b0b0b",
      color: "#f4efe5",
      padding: "35px",
      fontFamily: "Arial, sans-serif",
    },
    header: {
      display: "flex",
      justifyContent: "space-between",
      alignItems: "center",
      flexWrap: "wrap",
      gap: "15px",
      marginBottom: "30px",
    },
    button: {
      background: "#d6b77a",
      color: "#111",
      border: "none",
      padding: "11px 17px",
      borderRadius: "7px",
      cursor: "pointer",
      display: "flex",
      alignItems: "center",
      gap: "8px",
      fontWeight: "bold",
    },
    panel: {
      background: "#151515",
      border: "1px solid #333",
      borderRadius: "12px",
      padding: "22px",
      overflowX: "auto",
    },
    search: {
      background: "#222",
      border: "1px solid #444",
      color: "#fff",
      padding: "12px",
      borderRadius: "7px",
      width: "min(100%, 320px)",
      marginBottom: "22px",
      outline: "none",
    },
    table: {
      width: "100%",
      minWidth: "850px",
      borderCollapse: "collapse",
      textAlign: "left",
    },
    cell: {
      padding: "15px 12px",
      borderBottom: "1px solid #333",
      fontSize: "14px",
    },
    select: {
      background: "#222",
      color: "#d6b77a",
      border: "1px solid #555",
      borderRadius: "6px",
      padding: "8px",
    },
  };

  return (
    <div style={styles.page}>
      <div style={styles.header}>
        <div>
          <h1 style={{ color: "#d6b77a", marginBottom: "8px" }}>
            <ShoppingBag size={25} /> Orders Management
          </h1>
          <p style={{ color: "#999" }}>View and manage customer orders.</p>
        </div>

        <div style={{ display: "flex", gap: "10px" }}>
          <button style={styles.button} onClick={fetchOrders}>
            <RefreshCw size={16} /> Refresh
          </button>
          <button
            style={{ ...styles.button, background: "#333", color: "#fff" }}
            onClick={() => navigate("/admin/dashboard")}
          >
            <ArrowLeft size={16} /> Dashboard
          </button>
        </div>
      </div>

      <div style={styles.panel}>
        <input
          style={styles.search}
          placeholder="Search order ID, customer or status..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
        />

        {loading ? (
          <p>Loading orders...</p>
        ) : error ? (
          <p style={{ color: "#ff7777" }}>{error}</p>
        ) : filteredOrders.length === 0 ? (
          <p style={{ color: "#999" }}>No orders found.</p>
        ) : (
          <table style={styles.table}>
            <thead>
              <tr style={{ color: "#d6b77a" }}>
                {["Order ID", "Customer", "Total", "Date", "Status", "Update Status"].map(
                  (heading) => (
                    <th key={heading} style={styles.cell}>{heading}</th>
                  )
                )}
              </tr>
            </thead>
            <tbody>
              {filteredOrders.map((order) => (
                <tr key={order.id}>
                  <td style={styles.cell}>#{order.id}</td>
                  <td style={styles.cell}>
                    {order.customer_username || "Customer"}
                    <br />
                    <small style={{ color: "#999" }}>
                      {order.customer_email || ""}
                    </small>
                  </td>
                  <td style={styles.cell}>₹{order.total_amount}</td>
                  <td style={styles.cell}>
                    {order.created_at
                      ? new Date(order.created_at).toLocaleDateString()
                      : "-"}
                  </td>
                  <td style={styles.cell}>{order.status}</td>
                  <td style={styles.cell}>
                    <select
                      style={styles.select}
                      value={order.status}
                      disabled={updating === order.id}
                      onChange={(e) =>
                        updateStatus(order.id, e.target.value)
                      }
                    >
                      {[
                        "pending",
                        "confirmed",
                        "preparing",
                        "shipped",
                        "delivered",
                        "cancelled",
                      ].map((status) => (
                        <option key={status} value={status}>
                          {status.charAt(0).toUpperCase() + status.slice(1)}
                        </option>
                      ))}
                    </select>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>
    </div>
  );
}
