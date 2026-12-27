
import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { ArrowLeft, Plus, Pencil, Trash2, X } from "lucide-react";
import adminAPI from "../services/adminAPI";

export default function AdminCategories() {
  const navigate = useNavigate();
  const [categories, setCategories] = useState([]);
  const [showForm, setShowForm] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [form, setForm] = useState({ name: "", image: "" });
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const loadCategories = async () => {
    try {
      setError("");
      const response = await adminAPI.get("products/admin/categories/");
      setCategories(
        Array.isArray(response.data)
          ? response.data
          : response.data.results || []
      );
    } catch (err) {
      setError(err.response?.data?.detail || "Unable to load categories.");
    }
  };

  useEffect(() => {
    if (!localStorage.getItem("admin_access_token")) {
      navigate("/secure-admin");
      return;
    }
    loadCategories();
  }, []);

  const openAdd = () => {
    setEditingId(null);
    setForm({ name: "", image: "" });
    setShowForm(true);
  };

  const openEdit = (category) => {
    setEditingId(category.id);
    setForm({
      name: category.name || "",
      image: category.image || "",
    });
    setShowForm(true);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError("");

    try {
      if (editingId) {
        await adminAPI.put(
          `products/admin/categories/${editingId}/`,
          form
        );
      } else {
        await adminAPI.post("products/admin/categories/", form);
      }

      setShowForm(false);
      setForm({ name: "", image: "" });
      setEditingId(null);
      await loadCategories();
    } catch (err) {
      const details = err.response?.data;
      setError(
        typeof details === "object"
          ? Object.entries(details).map(([key, value]) => `${key}: ${value}`).join(" | ")
          : "Unable to save category."
      );
    } finally {
      setLoading(false);
    }
  };

  const deleteCategory = async (id) => {
    if (!window.confirm("Delete this category?")) return;

    try {
      await adminAPI.delete(`products/admin/categories/${id}/`);
      await loadCategories();
    } catch (err) {
      setError(
        err.response?.data?.detail ||
        "Unable to delete category. Check whether products are linked to it."
      );
    }
  };

  return (
    <main style={styles.page}>
      <header style={styles.header}>
        <div>
          <button
            style={styles.back}
            onClick={() => navigate("/admin/dashboard")}
          >
            <ArrowLeft size={17} /> Dashboard
          </button>
          <p style={styles.eyebrow}>AGNYADI ADMINISTRATION</p>
          <h1>Category Management</h1>
          <p style={styles.subtitle}>Organize your product categories.</p>
        </div>

        <button style={styles.addButton} onClick={openAdd}>
          <Plus size={18} /> Add Category
        </button>
      </header>

      {error && <div style={styles.error}>{error}</div>}

      <section style={styles.grid}>
        {categories.map((category) => (
          <div key={category.id} style={styles.card}>
            {category.image ? (
              <img src={category.image} alt={category.name} style={styles.image} />
            ) : (
              <div style={styles.placeholder}>NO IMAGE</div>
            )}

            <div style={styles.cardContent}>
              <h3>{category.name}</h3>
              <p style={styles.id}>Category #{category.id}</p>

              <div style={styles.actions}>
                <button
                  style={styles.edit}
                  onClick={() => openEdit(category)}
                >
                  <Pencil size={15} /> Edit
                </button>

                <button
                  style={styles.delete}
                  onClick={() => deleteCategory(category.id)}
                >
                  <Trash2 size={15} /> Delete
                </button>
              </div>
            </div>
          </div>
        ))}

        {categories.length === 0 && (
          <p style={styles.empty}>No categories available yet.</p>
        )}
      </section>

      {showForm && (
        <div style={styles.overlay}>
          <form onSubmit={handleSubmit} style={styles.modal}>
            <div style={styles.modalHeader}>
              <h2>{editingId ? "Edit Category" : "Add Category"}</h2>
              <button
                type="button"
                style={styles.close}
                onClick={() => setShowForm(false)}
              >
                <X size={20} />
              </button>
            </div>

            <label>Category Name</label>
            <input
              style={styles.field}
              placeholder="Enter category name"
              value={form.name}
              onChange={(e) =>
                setForm({ ...form, name: e.target.value })
              }
              required
            />

            <label>Category Image URL</label>
            <input
              style={styles.field}
              type="url"
              placeholder="https://example.com/image.jpg"
              value={form.image}
              onChange={(e) =>
                setForm({ ...form, image: e.target.value })
              }
            />

            <button
              type="submit"
              disabled={loading}
              style={styles.submit}
            >
              {loading
                ? "SAVING..."
                : editingId
                  ? "UPDATE CATEGORY"
                  : "CREATE CATEGORY"}
            </button>
          </form>
        </div>
      )}
    </main>
  );
}

const styles = {
  page: {
    minHeight: "100vh",
    background: "#0b0b0b",
    color: "#f4efe5",
    padding: "38px",
    boxSizing: "border-box",
    fontFamily: "Arial, sans-serif",
  },
  header: {
    display: "flex",
    justifyContent: "space-between",
    alignItems: "center",
    flexWrap: "wrap",
    gap: "20px",
    marginBottom: "35px",
  },
  back: {
    display: "flex",
    alignItems: "center",
    gap: "8px",
    background: "none",
    border: "none",
    color: "#d6b77a",
    cursor: "pointer",
    padding: 0,
    marginBottom: "25px",
  },
  eyebrow: { color: "#d6b77a", letterSpacing: "3px", fontSize: "10px" },
  subtitle: { color: "#888", fontSize: "13px" },
  addButton: {
    display: "flex",
    alignItems: "center",
    gap: "9px",
    background: "#d6b77a",
    color: "#111",
    border: "none",
    padding: "13px 20px",
    fontWeight: 700,
    cursor: "pointer",
  },
  grid: {
    display: "grid",
    gridTemplateColumns: "repeat(auto-fill, minmax(230px, 1fr))",
    gap: "20px",
  },
  card: { background: "#141414", border: "1px solid #ffffff18" },
  image: { width: "100%", height: "155px", objectFit: "cover" },
  placeholder: {
    height: "155px",
    display: "grid",
    placeItems: "center",
    background: "#202020",
    color: "#777",
    fontSize: "11px",
    letterSpacing: "2px",
  },
  cardContent: { padding: "18px" },
  id: { color: "#777", fontSize: "12px" },
  actions: { display: "flex", gap: "10px", marginTop: "18px" },
  edit: {
    display: "flex",
    alignItems: "center",
    gap: "6px",
    background: "#d6b77a18",
    color: "#d6b77a",
    border: "none",
    padding: "9px 12px",
    cursor: "pointer",
  },
  delete: {
    display: "flex",
    alignItems: "center",
    gap: "6px",
    background: "#ff555518",
    color: "#ff7777",
    border: "none",
    padding: "9px 12px",
    cursor: "pointer",
  },
  empty: { color: "#888" },
  error: { background: "#301818", color: "#ff8888", padding: "13px", marginBottom: "20px" },
  overlay: {
    position: "fixed",
    inset: 0,
    zIndex: 1000,
    background: "#000b",
    display: "grid",
    placeItems: "center",
    padding: "20px",
  },
  modal: {
    background: "#171717",
    border: "1px solid #d6b77a55",
    padding: "28px",
    width: "100%",
    maxWidth: "450px",
    boxSizing: "border-box",
    display: "flex",
    flexDirection: "column",
    gap: "12px",
  },
  modalHeader: { display: "flex", justifyContent: "space-between", alignItems: "center" },
  close: { background: "none", border: "none", color: "#d6b77a", cursor: "pointer" },
  field: {
    width: "100%",
    boxSizing: "border-box",
    padding: "13px",
    background: "#0b0b0b",
    border: "1px solid #ffffff25",
    color: "#fff",
    outline: "none",
  },
  submit: {
    padding: "14px",
    marginTop: "12px",
    background: "#d6b77a",
    color: "#111",
    border: "none",
    fontWeight: 700,
    cursor: "pointer",
  },
};
