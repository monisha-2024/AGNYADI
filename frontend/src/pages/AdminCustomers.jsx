
import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import {
  ArrowLeft,
  RefreshCw,
  Search,
  Users,
  Mail,
  CalendarDays,
  User,
} from "lucide-react";
import adminAPI from "../services/adminAPI";

export default function AdminCustomers() {
  const navigate = useNavigate();

  const [customers, setCustomers] = useState([]);
  const [search, setSearch] = useState("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const fetchCustomers = async () => {
    try {
      setLoading(true);
      setError("");

      const response = await adminAPI.get("accounts/admin/customers/");
      setCustomers(response.data);
    } catch (err) {
      if (err.response?.status === 401 || err.response?.status === 403) {
        navigate("/secure-admin");
      } else {
        setError("Unable to load customers. Please try again.");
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

    fetchCustomers();
  }, []);

  const filteredCustomers = customers.filter((customer) =>
    `${customer.username} ${customer.email}`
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
      borderRadius: "7px",
      padding: "11px 16px",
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
      width: "min(100%, 350px)",
      boxSizing: "border-box",
      background: "#222",
      border: "1px solid #444",
      color: "#fff",
      padding: "12px",
      borderRadius: "7px",
      marginBottom: "22px",
      outline: "none",
    },
    table: {
      width: "100%",
      minWidth: "700px",
      borderCollapse: "collapse",
      textAlign: "left",
    },
    cell: {
      padding: "16px 12px",
      borderBottom: "1px solid #333",
      fontSize: "14px",
    },
  };

  return (
    <div style={styles.page}>
      <div style={styles.header}>
        <div>
          <h1 style={{ color: "#d6b77a", marginBottom: "8px" }}>
            <Users size={25} /> Customers Management
          </h1>
          <p style={{ color: "#999" }}>
            View and monitor registered customer accounts.
          </p>
        </div>

        <div style={{ display: "flex", gap: "10px", flexWrap: "wrap" }}>
          <button style={styles.button} onClick={fetchCustomers}>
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
        <h2 style={{ color: "#d6b77a", marginTop: 0 }}>
          Registered Customers ({customers.length})
        </h2>

        <input
          style={styles.search}
          placeholder="Search by username or email..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
        />

        {loading ? (
          <p>Loading customers...</p>
        ) : error ? (
          <p style={{ color: "#ff7777" }}>{error}</p>
        ) : filteredCustomers.length === 0 ? (
          <p style={{ color: "#999" }}>No customers found.</p>
        ) : (
          <table style={styles.table}>
            <thead>
              <tr style={{ color: "#d6b77a" }}>
                {["ID", "Customer", "Email", "Joined Date", "Account Status"].map(
                  (heading) => (
                    <th key={heading} style={styles.cell}>
                      {heading}
                    </th>
                  )
                )}
              </tr>
            </thead>

            <tbody>
              {filteredCustomers.map((customer) => (
                <tr key={customer.id}>
                  <td style={styles.cell}>#{customer.id}</td>

                  <td style={styles.cell}>
                    <User size={15} /> {customer.username}
                  </td>

                  <td style={styles.cell}>
                    <Mail size={15} /> {customer.email || "-"}
                  </td>

                  <td style={styles.cell}>
                    <CalendarDays size={15} />{" "}
                    {customer.date_joined
                      ? new Date(customer.date_joined).toLocaleDateString()
                      : "-"}
                  </td>

                  <td style={styles.cell}>
                    <span
                      style={{
                        color: customer.is_active ? "#76d69a" : "#ff7777",
                        fontWeight: "bold",
                      }}
                    >
                      {customer.is_active ? "Active" : "Inactive"}
                    </span>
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
