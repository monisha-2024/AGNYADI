
import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { ArrowLeft, Plus, Search, Pencil, Trash2, X } from "lucide-react";
import adminAPI from "../services/adminAPI";

export default function AdminProducts() {
  const navigate = useNavigate();

  const [products, setProducts] = useState([]);
  const [categories, setCategories] = useState([]);
  const [search, setSearch] = useState("");
  const [showForm, setShowForm] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [error, setError] = useState("");
  const [saving, setSaving] = useState(false);

  const emptyForm = {
    name: "",
    category: "",
    description: "",
    price: "",
    image: "",
    stock: 0,
    is_available: true,
  };

  const [form, setForm] = useState(emptyForm);

  const loadData = async () => {
    try {
      setError("");
      const [productRes, categoryRes] = await Promise.all([
        adminAPI.get("products/admin/"),
        adminAPI.get("products/admin/categories/"),
      ]);

      setProducts(Array.isArray(productRes.data) ? productRes.data : productRes.data.results || []);
      setCategories(Array.isArray(categoryRes.data) ? categoryRes.data : categoryRes.data.results || []);
    } catch (err) {
      setError(err.response?.data?.detail || "Unable to load products.");
    }
  };

  useEffect(() => {
    if (!localStorage.getItem("admin_access_token")) {
      navigate("/secure-admin");
      return;
    }
    loadData();
  }, []);

  const openAddForm = () => {
    setEditingId(null);
    setForm(emptyForm);
    setShowForm(true);
  };

  const openEditForm = (product) => {
    setEditingId(product.id);
    setForm({
      name: product.name || "",
      category: product.category || "",
      description: product.description || "",
      price: product.price || "",
      image: product.image || "",
      stock: product.stock ?? 0,
      is_available: product.is_available ?? true,
    });
    setShowForm(true);
  };

  const handleChange = (e) => {
    const { name, value, type, checked } = e.target;
    setForm((previous) => ({
      ...previous,
      [name]: type === "checkbox" ? checked : value,
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSaving(true);
    setError("");

    try {
      const payload = {
        ...form,
        category: form.category ? Number(form.category) : null,
        price: Number(form.price),
        stock: Number(form.stock),
      };

      if (editingId) {
        await adminAPI.put(`products/admin/${editingId}/`, payload);
      } else {
        await adminAPI.post("products/admin/", payload);
      }

      setShowForm(false);
      setForm(emptyForm);
      setEditingId(null);
      await loadData();
    } catch (err) {
      const details = err.response?.data;
      setError(
        typeof details === "object"
          ? Object.entries(details).map(([key, value]) => `${key}: ${value}`).join(" | ")
          : "Unable to save product."
      );
    } finally {
      setSaving(false);
    }
  };

  const deleteProduct = async (id) => {
    if (!window.confirm("Are you sure you want to delete this product?")) return;

    try {
      await adminAPI.delete(`products/admin/${id}/`);
      await loadData();
    } catch (err) {
      setError(err.response?.data?.detail || "Unable to delete product.");
    }
  };

  const filteredProducts = products.filter((product) =>
    product.name.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <main style={styles.page}>
      <header style={styles.header}>
        <div>
          <button style={styles.back} onClick={() => navigate("/admin/dashboard")}>
            <ArrowLeft size={17} /> Dashboard
          </button>
          <p style={styles.eyebrow}>AGNYADI ADMINISTRATION</p>
          <h1>Product Management</h1>
          <p style={styles.subtitle}>Manage your store inventory and products.</p>
        </div>

        <button style={styles.addButton} onClick={openAddForm}>
          <Plus size={18} /> Add Product
        </button>
      </header>

      {error && <div style={styles.error}>{error}</div>}

      <section style={styles.toolbar}>
        <Search size={18} color="#aaa" />
        <input
          placeholder="Search products..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          style={styles.search}
        />
      </section>

      <section style={styles.tableCard}>
        <div style={styles.tableScroll}>
          <table style={styles.table}>
            <thead>
              <tr>
                <th>PRODUCT</th>
                <th>CATEGORY</th>
                <th>PRICE</th>
                <th>STOCK</th>
                <th>STATUS</th>
                <th>ACTIONS</th>
              </tr>
            </thead>
            <tbody>
              {filteredProducts.map((product) => (
                <tr key={product.id}>
                  <td>
                    <div style={styles.productCell}>
                      {product.image && (
                        <img src={product.image} alt="" style={styles.image} />
                      )}
                      <span>{product.name}</span>
                    </div>
                  </td>
                  <td>{product.category_name || "Uncategorized"}</td>
                  <td>₹{Number(product.price).toLocaleString("en-IN")}</td>
                  <td>{product.stock}</td>
                  <td>
                    <span style={styles.status}>
                      {product.is_available ? "Available" : "Unavailable"}
                    </span>
                  </td>
                  <td>
                    <div style={styles.actions}>
                      <button
                        style={styles.iconButton}
                        onClick={() => openEditForm(product)}
                        title="Edit"
                      >
                        <Pencil size={16} />
                      </button>
                      <button
                        style={styles.deleteButton}
                        onClick={() => deleteProduct(product.id)}
                        title="Delete"
                      >
                        <Trash2 size={16} />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}

              {filteredProducts.length === 0 && (
                <tr>
                  <td colSpan="6" style={styles.empty}>No products found.</td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </section>

      {showForm && (
        <div style={styles.overlay}>
          <form onSubmit={handleSubmit} style={styles.modal}>
            <div style={styles.modalHeader}>
              <h2>{editingId ? "Edit Product" : "Add New Product"}</h2>
              <button
                type="button"
                style={styles.close}
                onClick={() => setShowForm(false)}
              >
                <X size={20} />
              </button>
            </div>

            <label>Product Name</label>
            <input name="name" value={form.name} onChange={handleChange} required style={styles.field} />

            <label>Category</label>
            <select name="category" value={form.category} onChange={handleChange} style={styles.field}>
              <option value="">Select category</option>
              {categories.map((category) => (
                <option key={category.id} value={category.id}>{category.name}</option>
              ))}
            </select>

            <label>Description</label>
            <textarea name="description" value={form.description} onChange={handleChange} required style={{ ...styles.field, minHeight: "85px" }} />

            <div style={styles.formGrid}>
              <div>
                <label>Price (₹)</label>
                <input type="number" name="price" min="0.01" step="0.01" value={form.price} onChange={handleChange} required style={styles.field} />
              </div>
              <div>
                <label>Stock</label>
                <input type="number" name="stock" min="0" value={form.stock} onChange={handleChange} required style={styles.field} />
              </div>
            </div>

            <label>Image URL</label>
            <input type="url" name="image" value={form.image} onChange={handleChange} style={styles.field} />

            <label style={styles.checkboxLabel}>
              <input type="checkbox" name="is_available" checked={form.is_available} onChange={handleChange} />
              Product is available
            </label>

            <button type="submit" disabled={saving} style={styles.submit}>
              {saving ? "SAVING..." : editingId ? "UPDATE PRODUCT" : "CREATE PRODUCT"}
            </button>
          </form>
        </div>
      )}
    </main>
  );
}

const styles = {
  page: { minHeight: "100vh", background: "#0b0b0b", color: "#f4efe5", padding: "38px", boxSizing: "border-box", fontFamily: "Arial, sans-serif" },
  header: { display: "flex", justifyContent: "space-between", alignItems: "center", flexWrap: "wrap", gap: "20px", marginBottom: "35px" },
  back: { display: "flex", alignItems: "center", gap: "8px", background: "none", border: "none", color: "#d6b77a", cursor: "pointer", padding: 0, marginBottom: "25px" },
  eyebrow: { color: "#d6b77a", letterSpacing: "3px", fontSize: "10px" },
  subtitle: { color: "#888", fontSize: "13px" },
  addButton: { display: "flex", alignItems: "center", gap: "9px", background: "#d6b77a", color: "#111", border: "none", padding: "13px 20px", fontWeight: 700, cursor: "pointer" },
  toolbar: { display: "flex", alignItems: "center", gap: "12px", background: "#141414", border: "1px solid #ffffff18", padding: "13px 17px", maxWidth: "400px", marginBottom: "22px" },
  search: { background: "transparent", border: "none", outline: "none", color: "#fff", width: "100%" },
  tableCard: { background: "#141414", border: "1px solid #ffffff15", padding: "18px" },
  tableScroll: { overflowX: "auto" },
  table: { width: "100%", minWidth: "800px", borderCollapse: "collapse", textAlign: "left" },
  productCell: { display: "flex", alignItems: "center", gap: "12px" },
  image: { width: "42px", height: "42px", objectFit: "cover", borderRadius: "4px" },
  actions: { display: "flex", gap: "8px" },
  iconButton: { background: "#d6b77a18", color: "#d6b77a", border: "none", padding: "9px", cursor: "pointer" },
  deleteButton: { background: "#ff555518", color: "#ff7777", border: "none", padding: "9px", cursor: "pointer" },
  status: { color: "#d6b77a", fontSize: "12px" },
  empty: { textAlign: "center", padding: "35px", color: "#888" },
  error: { background: "#301818", color: "#ff8888", padding: "13px", marginBottom: "20px", fontSize: "13px" },
  overlay: { position: "fixed", inset: 0, zIndex: 1000, background: "#000b", display: "grid", placeItems: "center", padding: "20px", overflowY: "auto" },
  modal: { background: "#171717", border: "1px solid #d6b77a55", padding: "28px", width: "100%", maxWidth: "540px", maxHeight: "90vh", overflowY: "auto", boxSizing: "border-box", display: "flex", flexDirection: "column", gap: "10px" },
  modalHeader: { display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "15px" },
  close: { background: "none", border: "none", color: "#d6b77a", cursor: "pointer" },
  field: { width: "100%", boxSizing: "border-box", padding: "12px", background: "#0b0b0b", border: "1px solid #ffffff25", color: "#fff", outline: "none", marginBottom: "9px" },
  formGrid: { display: "grid", gridTemplateColumns: "1fr 1fr", gap: "15px" },
  checkboxLabel: { display: "flex", alignItems: "center", gap: "10px", margin: "10px 0" },
  submit: { padding: "14px", background: "#d6b77a", color: "#111", border: "none", fontWeight: 700, cursor: "pointer", marginTop: "12px" },
};
