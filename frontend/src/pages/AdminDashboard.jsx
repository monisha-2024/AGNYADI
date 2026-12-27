
import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import {
  LayoutDashboard,
  ShoppingBag,
  Package,
  Users,
  Store,
  TrendingUp,
  AlertTriangle,
  Clock,
  LogOut,
  RefreshCw,
  Utensils,
  Layers,
} from "lucide-react";
import adminAPI from "../services/adminAPI";

export default function AdminDashboard() {
  const navigate = useNavigate();

  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const fetchDashboard = async () => {
    try {
      setLoading(true);
      setError("");

      const response = await adminAPI.get("orders/admin/dashboard/");
      setData(response.data);
    } catch (err) {
      setError(
        err.response?.data?.detail ||
        "Unable to load dashboard. Please sign in again."
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (!localStorage.getItem("admin_access_token")) {
      navigate("/secure-admin");
      return;
    }

    fetchDashboard();
  }, []);

  const logout = () => {
    localStorage.removeItem("admin_access_token");
    localStorage.removeItem("admin_refresh_token");
    navigate("/secure-admin");
  };

  const stats = [
    {
      title: "Total Orders",
      value: data?.total_orders ?? 0,
      icon: ShoppingBag,
    },
    {
      title: "Total Revenue",
      value: `₹${Number(data?.total_revenue ?? 0).toLocaleString("en-IN")}`,
      icon: TrendingUp,
    },
    {
      title: "Total Products",
      value: data?.total_products ?? 0,
      icon: Package,
    },
    {
      title: "Customers",
      value: data?.total_customers ?? 0,
      icon: Users,
    },
    {
      title: "Restaurants",
      value: data?.total_restaurants ?? 0,
      icon: Store,
    },
    {
      title: "Low Stock Products",
      value: data?.low_stock_products ?? 0,
      icon: AlertTriangle,
    },
  ];

  return (
    <div style={styles.layout}>
      <aside style={styles.sidebar}>
        <div style={styles.logo}>
          AGNYADI<span style={{ color: "#d6b77a" }}>.</span>
          <p style={styles.logoSub}>ADMINISTRATION</p>
        </div>

        <div style={styles.navLabel}>MAIN MENU</div>

        <div style={styles.activeNav}>
          <LayoutDashboard size={18} />
          Dashboard
        </div>

        <div style={styles.navLabel}>MANAGEMENT</div>
        <button
  style={styles.navItem}
  onClick={() => navigate("/admin/categories")}
>
  <Layers size={18} /> Categories
</button>

        <button style={styles.navItem} onClick={() => navigate("/admin/products")}>
  <Package size={18} /> Products
</button>

<button style={styles.navItem} onClick={() => navigate("/admin/orders")}>
  <ShoppingBag size={18} /> Orders
</button>

<button style={styles.navItem} onClick={() => navigate("/admin/restaurants")}>
  <Store size={18} /> Restaurants
</button>

<button style={styles.navItem} onClick={() => navigate("/admin/menu-items")}>
  <Utensils size={18} /> Menu Items
</button>

<button style={styles.navItem} onClick={() => navigate("/admin/customers")}>
  <Users size={18} /> Customers
</button>

        <div style={styles.sidebarBottom}>
          <button onClick={logout} style={styles.logout}>
            <LogOut size={18} />
            Sign Out
          </button>
        </div>
      </aside>

      <main style={styles.main}>
        <header style={styles.header}>
          <div>
            <p style={styles.eyebrow}>AGNYADI MANAGEMENT</p>
            <h1 style={styles.heading}>Dashboard</h1>
            <p style={styles.subtitle}>
              Welcome back, Administrator
            </p>
          </div>

          <button onClick={fetchDashboard} style={styles.refresh}>
            <RefreshCw size={16} />
            Refresh
          </button>
        </header>

        {loading ? (
          <p style={styles.message}>Loading dashboard...</p>
        ) : error ? (
          <div style={styles.error}>
            {error}
            <button onClick={fetchDashboard} style={styles.retry}>
              Try Again
            </button>
          </div>
        ) : (
          <>
            <section style={styles.statsGrid}>
              {stats.map((item) => {
                const Icon = item.icon;

                return (
                  <div key={item.title} style={styles.statCard}>
                    <div style={styles.statTop}>
                      <span style={styles.statTitle}>{item.title}</span>
                      <Icon size={20} color="#d6b77a" />
                    </div>
                    <h2 style={styles.statValue}>{item.value}</h2>
                  </div>
                );
              })}
            </section>

            <section style={styles.summaryGrid}>
              <div style={styles.summaryCard}>
                <Clock size={20} color="#d6b77a" />
                <p>Today's Orders</p>
                <h2>{data?.today_orders ?? 0}</h2>
              </div>

              <div style={styles.summaryCard}>
                <ShoppingBag size={20} color="#d6b77a" />
                <p>Pending Orders</p>
                <h2>{data?.pending_orders ?? 0}</h2>
              </div>

              <div style={styles.summaryCard}>
                <Package size={20} color="#d6b77a" />
                <p>Categories</p>
                <h2>{data?.total_categories ?? 0}</h2>
              </div>

              <div style={styles.summaryCard}>
                <Utensils size={20} color="#d6b77a" />
                <p>Menu Items</p>
                <h2>{data?.total_menu_items ?? 0}</h2>
              </div>
            </section>

            <section style={styles.ordersSection}>
              <div style={styles.sectionHeader}>
                <div>
                  <h2>Recent Orders</h2>
                  <p>Latest customer orders</p>
                </div>
              </div>

              <div style={{ overflowX: "auto" }}>
                <table style={styles.table}>
                  <thead>
                    <tr>
                      <th>ORDER ID</th>
                      <th>CUSTOMER</th>
                      <th>AMOUNT</th>
                      <th>STATUS</th>
                      <th>DATE</th>
                    </tr>
                  </thead>

                  <tbody>
                    {data?.recent_orders?.length > 0 ? (
                      data.recent_orders.map((order) => (
                        <tr key={order.id}>
                          <td>#{order.id}</td>
                          <td>{order.customer_username}</td>
                          <td>
                            ₹{Number(order.total_amount).toLocaleString("en-IN")}
                          </td>
                          <td>
                            <span style={styles.status}>
                              {order.status}
                            </span>
                          </td>
                          <td>
                            {new Date(order.created_at).toLocaleDateString("en-IN")}
                          </td>
                        </tr>
                      ))
                    ) : (
                      <tr>
                        <td colSpan="5" style={styles.empty}>
                          No orders available yet.
                        </td>
                      </tr>
                    )}
                  </tbody>
                </table>
              </div>
            </section>
          </>
        )}
      </main>
    </div>
  );
}

const styles = {
  layout: {
    minHeight: "100vh",
    display: "flex",
    background: "#0b0b0b",
    color: "#f4efe5",
    fontFamily: "Arial, sans-serif",
  },
  sidebar: {
    width: "245px",
    flexShrink: 0,
    background: "#111111",
    borderRight: "1px solid #ffffff12",
    padding: "30px 18px",
    boxSizing: "border-box",
    display: "flex",
    flexDirection: "column",
  },
  logo: {
    fontSize: "23px",
    fontWeight: 800,
    letterSpacing: "2px",
    padding: "0 12px",
    marginBottom: "55px",
  },
  logoSub: {
    fontSize: "9px",
    color: "#888",
    letterSpacing: "3px",
    marginTop: "7px",
  },
  navLabel: {
    fontSize: "10px",
    color: "#777",
    letterSpacing: "2px",
    margin: "20px 12px 13px",
  },
  activeNav: {
    display: "flex",
    alignItems: "center",
    gap: "13px",
    padding: "14px 12px",
    background: "#d6b77a18",
    color: "#d6b77a",
    borderLeft: "3px solid #d6b77a",
    fontSize: "14px",
  },
  navItem: {
  display: "flex",
  alignItems: "center",
  gap: "13px",
  padding: "14px 12px",
  color: "#aaa49a",
  fontSize: "14px",
  background: "transparent",
  border: "none",
  width: "100%",
  textAlign: "left",
  cursor: "pointer",
},
  sidebarBottom: {
    marginTop: "auto",
    paddingTop: "30px",
  },
  logout: {
    width: "100%",
    display: "flex",
    alignItems: "center",
    gap: "12px",
    padding: "14px 12px",
    background: "transparent",
    border: "1px solid #ffffff20",
    color: "#d6b77a",
    cursor: "pointer",
  },
  main: {
    flex: 1,
    minWidth: 0,
    padding: "40px",
  },
  header: {
    display: "flex",
    justifyContent: "space-between",
    alignItems: "center",
    flexWrap: "wrap",
    gap: "20px",
    marginBottom: "38px",
  },
  eyebrow: {
    color: "#d6b77a",
    fontSize: "10px",
    letterSpacing: "3px",
  },
  heading: {
    fontSize: "32px",
    margin: "10px 0",
  },
  subtitle: {
    color: "#888",
    fontSize: "13px",
  },
  refresh: {
    display: "flex",
    alignItems: "center",
    gap: "9px",
    padding: "12px 18px",
    background: "#d6b77a",
    color: "#111",
    border: "none",
    cursor: "pointer",
    fontWeight: 600,
  },
  statsGrid: {
    display: "grid",
    gridTemplateColumns: "repeat(auto-fit, minmax(190px, 1fr))",
    gap: "18px",
  },
  statCard: {
    padding: "24px",
    background: "#141414",
    border: "1px solid #ffffff12",
  },
  statTop: {
    display: "flex",
    justifyContent: "space-between",
    gap: "10px",
  },
  statTitle: {
    color: "#999",
    fontSize: "13px",
  },
  statValue: {
    fontSize: "27px",
    margin: "25px 0 0",
    fontWeight: 600,
  },
  summaryGrid: {
    display: "grid",
    gridTemplateColumns: "repeat(auto-fit, minmax(160px, 1fr))",
    gap: "18px",
    marginTop: "22px",
  },
  summaryCard: {
    background: "#141414",
    border: "1px solid #ffffff12",
    padding: "22px",
  },
  ordersSection: {
    marginTop: "35px",
    background: "#141414",
    border: "1px solid #ffffff12",
    padding: "25px",
  },
  sectionHeader: {
    marginBottom: "25px",
  },
  table: {
    width: "100%",
    borderCollapse: "collapse",
    textAlign: "left",
    minWidth: "650px",
  },
  status: {
    color: "#d6b77a",
    background: "#d6b77a18",
    padding: "6px 10px",
    fontSize: "11px",
    textTransform: "capitalize",
  },
  empty: {
    textAlign: "center",
    color: "#888",
    padding: "30px",
  },
  message: {
    color: "#d6b77a",
  },
  error: {
    padding: "20px",
    color: "#ff7777",
    background: "#241414",
  },
  retry: {
    display: "block",
    marginTop: "15px",
    padding: "10px 16px",
    cursor: "pointer",
  },
};
