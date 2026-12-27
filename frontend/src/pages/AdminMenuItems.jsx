
import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import {
  ArrowLeft, Plus, Pencil, Trash2, RefreshCw, Utensils, X
} from "lucide-react";
import adminAPI from "../services/adminAPI";

export default function AdminMenuItems() {
  const navigate = useNavigate();

  const [items, setItems] = useState([]);
  const [restaurants, setRestaurants] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [error, setError] = useState("");

  const emptyForm = {
    restaurant: "",
    name: "",
    description: "",
    price: "",
    image: "",
    is_available: true,
  };

  const [form, setForm] = useState(emptyForm);

  const fetchData = async () => {
    try {
      setLoading(true);
      setError("");

      const [itemResponse, restaurantResponse] = await Promise.all([
        adminAPI.get("restaurants/admin/menu-items/"),
        adminAPI.get("restaurants/admin/"),
      ]);

      setItems(itemResponse.data);
      setRestaurants(restaurantResponse.data);
    } catch (err) {
      if (err.response?.status === 401 || err.response?.status === 403) {
        navigate("/secure-admin");
      } else {
        setError("Unable to load menu items.");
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

    fetchData();
  }, []);

  const openAddForm = () => {
    setEditingId(null);
    setForm({
      ...emptyForm,
      restaurant: restaurants.length ? String(restaurants[0].id) : "",
    });
    setShowForm(true);
  };

  const openEditForm = (item) => {
    setEditingId(item.id);
    setForm({
      restaurant: String(item.restaurant),
      name: item.name || "",
      description: item.description || "",
      price: item.price || "",
      image: item.image || "",
      is_available: item.is_available,
    });
    setShowForm(true);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    const payload = {
      ...form,
      restaurant: Number(form.restaurant),
      price: Number(form.price),
    };

    try {
      if (editingId) {
        await adminAPI.put(
          `restaurants/admin/menu-items/${editingId}/`,
          payload
        );
        alert("Menu item updated successfully!");
      } else {
        await adminAPI.post("restaurants/admin/menu-items/", payload);
        alert("Menu item added successfully!");
      }

      setShowForm(false);
      setEditingId(null);
      setForm(emptyForm);
      fetchData();
    } catch (err) {
      console.error(err.response?.data || err);
      alert("Unable to save menu item. Check the entered details.");
    }
  };

  const deleteItem = async (id) => {
    if (!window.confirm("Are you sure you want to delete this menu item?")) {
      return;
    }

    try {
      await adminAPI.delete(`restaurants/admin/menu-items/${id}/`);
      alert("Menu item deleted successfully!");
      fetchData();
    } catch (err) {
      console.error(err.response?.data || err);
      alert("Unable to delete menu item.");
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
            <Utensils size={25} /> Menu Items Management
          </h1>
          <p style={{ color: "#999" }}>
            Manage restaurant menus, prices and availability.
          </p>
        </div>

        <div style={{ display: "flex", gap: "10px", flexWrap: "wrap" }}>
          <button style={styles.button} onClick={fetchData}>
            <RefreshCw size={16} /> Refresh
          </button>
          <button style={styles.button} onClick={openAddForm}>
            <Plus size={17} /> Add Menu Item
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
              {editingId ? "Edit Menu Item" : "Add New Menu Item"}
            </h2>
            <button
              onClick={() => setShowForm(false)}
              style={{
                background: "none",
                border: "none",
                color: "#fff",
                cursor: "pointer",
              }}
            >
              <X />
            </button>
          </div>

          <form onSubmit={handleSubmit}>
            <label style={styles.label}>Select Restaurant</label>
            <select
              style={styles.input}
              required
              value={form.restaurant}
              onChange={(e) =>
                setForm({ ...form, restaurant: e.target.value })
              }
            >
              <option value="">Choose Restaurant</option>
              {restaurants.map((restaurant) => (
                <option key={restaurant.id} value={restaurant.id}>
                  {restaurant.name}
                </option>
              ))}
            </select>

            <div style={styles.grid}>
              <div>
                <label style={styles.label}>Item Name</label>
                <input
                  style={styles.input}
                  required
                  value={form.name}
                  onChange={(e) =>
                    setForm({ ...form, name: e.target.value })
                  }
                />
              </div>

              <div>
                <label style={styles.label}>Price (₹)</label>
                <input
                  style={styles.input}
                  type="number"
                  min="0.01"
                  step="0.01"
                  required
                  value={form.price}
                  onChange={(e) =>
                    setForm({ ...form, price: e.target.value })
                  }
                />
              </div>

              <div>
                <label style={styles.label}>Image URL</label>
                <input
                  style={styles.input}
                  value={form.image}
                  onChange={(e) =>
                    setForm({ ...form, image: e.target.value })
                  }
                />
              </div>
            </div>

            <label style={styles.label}>Description</label>
            <textarea
              style={{ ...styles.input, minHeight: "90px", resize: "vertical" }}
              value={form.description}
              onChange={(e) =>
                setForm({ ...form, description: e.target.value })
              }
            />

            <label style={styles.label}>Availability</label>
            <select
              style={styles.input}
              value={String(form.is_available)}
              onChange={(e) =>
                setForm({
                  ...form,
                  is_available: e.target.value === "true",
                })
              }
            >
              <option value="true">Available</option>
              <option value="false">Unavailable</option>
            </select>

            <button type="submit" style={styles.button}>
              {editingId ? "Update Menu Item" : "Save Menu Item"}
            </button>
          </form>
        </div>
      )}

      <div style={styles.panel}>
        <h2 style={{ color: "#d6b77a", marginTop: 0 }}>
          All Menu Items ({items.length})
        </h2>

        {loading ? (
          <p>Loading menu items...</p>
        ) : error ? (
          <p style={{ color: "#ff7777" }}>{error}</p>
        ) : items.length === 0 ? (
          <p style={{ color: "#999" }}>No menu items added yet.</p>
        ) : (
          <div style={styles.grid}>
            {items.map((item) => (
              <div key={item.id} style={styles.card}>
                {item.image ? (
                  <img
                    src={item.image}
                    alt={item.name}
                    style={styles.image}
                  />
                ) : (
                  <div
                    style={{
                      ...styles.image,
                      display: "grid",
                      placeItems: "center",
                      color: "#888",
                    }}
                  >
                    NO IMAGE
                  </div>
                )}

                <div style={{ padding: "16px" }}>
                  <h3 style={{ color: "#d6b77a", marginTop: 0 }}>
                    {item.name}
                  </h3>
                  <p style={{ color: "#aaa", fontSize: "13px" }}>
                    {item.description || "No description"}
                  </p>
                  <p>
                    Restaurant:{" "}
                    {restaurants.find(
                      (restaurant) => restaurant.id === item.restaurant
                    )?.name || "Restaurant"}
                  </p>
                  <h3>₹{item.price}</h3>
                  <p
                    style={{
                      color: item.is_available ? "#76d69a" : "#ff7777",
                    }}
                  >
                    {item.is_available ? "Available" : "Unavailable"}
                  </p>

                  <div style={{ display: "flex", gap: "10px" }}>
                    <button
                      style={styles.button}
                      onClick={() => openEditForm(item)}
                    >
                      <Pencil size={15} /> Edit
                    </button>
                    <button
                      style={{
                        ...styles.button,
                        background: "#7e2929",
                        color: "#fff",
                      }}
                      onClick={() => deleteItem(item.id)}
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
