
import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { ArrowLeft, Plus, Pencil, Trash2, RefreshCw, Store, X } from "lucide-react";
import adminAPI from "../services/adminAPI";

export default function AdminRestaurants() {
  const navigate = useNavigate();
  const [restaurants, setRestaurants] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [error, setError] = useState("");

  const emptyForm = {
    name: "",
    description: "",
    image: "",
    address: "",
    phone: "",
    is_open: true,
  };

  const [form, setForm] = useState(emptyForm);

  const fetchRestaurants = async () => {
    try {
      setLoading(true);
      setError("");
      const response = await adminAPI.get("restaurants/admin/");
      setRestaurants(response.data);
    } catch (err) {
      if (err.response?.status === 401 || err.response?.status === 403) {
        navigate("/secure-admin");
      } else {
        setError("Unable to load restaurants.");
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
    fetchRestaurants();
  }, []);

  const openAddForm = () => {
    setEditingId(null);
    setForm(emptyForm);
    setShowForm(true);
  };

  const openEditForm = (restaurant) => {
    setEditingId(restaurant.id);
    setForm({
      name: restaurant.name || "",
      description: restaurant.description || "",
      image: restaurant.image || "",
      address: restaurant.address || "",
      phone: restaurant.phone || "",
      is_open: restaurant.is_open,
    });
    setShowForm(true);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    try {
      if (editingId) {
        await adminAPI.put(`restaurants/admin/${editingId}/`, form);
        alert("Restaurant updated successfully!");
      } else {
        await adminAPI.post("restaurants/admin/", form);
        alert("Restaurant added successfully!");
      }

      setShowForm(false);
      setForm(emptyForm);
      setEditingId(null);
      fetchRestaurants();
    } catch (err) {
      console.error(err.response?.data || err);
      alert("Unable to save restaurant. Check the entered details.");
    }
  };

  const deleteRestaurant = async (id) => {
    if (!window.confirm("Are you sure you want to delete this restaurant?")) {
      return;
    }

    try {
      await adminAPI.delete(`restaurants/admin/${id}/`);
      alert("Restaurant deleted successfully!");
      fetchRestaurants();
    } catch (err) {
      console.error(err.response?.data || err);
      alert("Unable to delete restaurant.");
    }
  };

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
    },
    grid: {
      display: "grid",
      gridTemplateColumns: "repeat(auto-fill, minmax(250px, 1fr))",
      gap: "20px",
    },
    card: {
      background: "#202020",
      border: "1px solid #383838",
      borderRadius: "10px",
      overflow: "hidden",
    },
    image: {
      width: "100%",
      height: "165px",
      objectFit: "cover",
      background: "#292929",
    },
    input: {
      width: "100%",
      boxSizing: "border-box",
      padding: "12px",
      marginTop: "7px",
      marginBottom: "16px",
      borderRadius: "6px",
      border: "1px solid #444",
      background: "#222",
      color: "#fff",
      outline: "none",
    },
    label: {
      color: "#d6b77a",
      fontSize: "14px",
      fontWeight: "bold",
    },
  };

  return (
    <div style={styles.page}>
      <div style={styles.header}>
        <div>
          <h1 style={{ color: "#d6b77a", marginBottom: "8px" }}>
            <Store size={25} /> Restaurants Management
          </h1>
          <p style={{ color: "#999" }}>Manage restaurants and their details.</p>
        </div>

        <div style={{ display: "flex", gap: "10px", flexWrap: "wrap" }}>
          <button style={styles.button} onClick={fetchRestaurants}>
            <RefreshCw size={16} /> Refresh
          </button>
          <button style={styles.button} onClick={openAddForm}>
            <Plus size={17} /> Add Restaurant
          </button>
          <button
            style={{ ...styles.button, background: "#333", color: "#fff" }}
            onClick={() => navigate("/admin/dashboard")}
          >
            <ArrowLeft size={16} /> Dashboard
          </button>
        </div>
      </div>

      {showForm && (
        <div style={{ ...styles.panel, marginBottom: "25px" }}>
          <div style={{ display: "flex", justifyContent: "space-between" }}>
            <h2 style={{ color: "#d6b77a", marginTop: 0 }}>
              {editingId ? "Edit Restaurant" : "Add New Restaurant"}
            </h2>
            <button
              onClick={() => setShowForm(false)}
              style={{ background: "none", border: "none", color: "#fff", cursor: "pointer" }}
            >
              <X />
            </button>
          </div>

          <form onSubmit={handleSubmit}>
            <div style={styles.grid}>
              <div>
                <label style={styles.label}>Restaurant Name</label>
                <input style={styles.input} required value={form.name}
                  onChange={(e) => setForm({ ...form, name: e.target.value })} />
              </div>
              <div>
                <label style={styles.label}>Phone</label>
                <input style={styles.input} value={form.phone}
                  onChange={(e) => setForm({ ...form, phone: e.target.value })} />
              </div>
              <div>
                <label style={styles.label}>Address</label>
                <input style={styles.input} required value={form.address}
                  onChange={(e) => setForm({ ...form, address: e.target.value })} />
              </div>
              <div>
                <label style={styles.label}>Image URL</label>
                <input style={styles.input} value={form.image}
                  onChange={(e) => setForm({ ...form, image: e.target.value })} />
              </div>
            </div>

            <label style={styles.label}>Description</label>
            <textarea style={{ ...styles.input, minHeight: "90px", resize: "vertical" }}
              value={form.description}
              onChange={(e) => setForm({ ...form, description: e.target.value })} />

            <label style={styles.label}>Restaurant Status</label>
            <select style={styles.input} value={String(form.is_open)}
              onChange={(e) => setForm({ ...form, is_open: e.target.value === "true" })}>
              <option value="true">Open</option>
              <option value="false">Closed</option>
            </select>

            <button type="submit" style={styles.button}>
              {editingId ? "Update Restaurant" : "Save Restaurant"}
            </button>
          </form>
        </div>
      )}

      <div style={styles.panel}>
        <h2 style={{ color: "#d6b77a", marginTop: 0 }}>
          All Restaurants ({restaurants.length})
        </h2>

        {loading ? (
          <p>Loading restaurants...</p>
        ) : error ? (
          <p style={{ color: "#ff7777" }}>{error}</p>
        ) : restaurants.length === 0 ? (
          <p style={{ color: "#999" }}>No restaurants added yet.</p>
        ) : (
          <div style={styles.grid}>
            {restaurants.map((restaurant) => (
              <div key={restaurant.id} style={styles.card}>
                {restaurant.image ? (
                  <img src={restaurant.image} alt={restaurant.name} style={styles.image} />
                ) : (
                  <div style={{ ...styles.image, display: "grid", placeItems: "center", color: "#888" }}>
                    NO IMAGE
                  </div>
                )}

                <div style={{ padding: "16px" }}>
                  <h3 style={{ color: "#d6b77a", marginTop: 0 }}>
                    {restaurant.name}
                  </h3>
                  <p style={{ color: "#aaa", fontSize: "13px" }}>
                    {restaurant.description || "No description"}
                  </p>
                  <p style={{ fontSize: "13px" }}>Address: {restaurant.address}</p>
                  <p style={{ fontSize: "13px" }}>Phone: {restaurant.phone || "-"}</p>
                  <p style={{ color: restaurant.is_open ? "#76d69a" : "#ff7777" }}>
                    {restaurant.is_open ? "Open" : "Closed"}
                  </p>

                  <div style={{ display: "flex", gap: "10px", marginTop: "15px" }}>
                    <button style={styles.button} onClick={() => openEditForm(restaurant)}>
                      <Pencil size={15} /> Edit
                    </button>
                    <button
                      style={{ ...styles.button, background: "#7e2929", color: "#fff" }}
                      onClick={() => deleteRestaurant(restaurant.id)}
                    >
                      <Trash2 size={15} /> Delete
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
