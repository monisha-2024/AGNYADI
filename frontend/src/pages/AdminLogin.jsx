
import { useState ,useEffect} from "react";
import { useNavigate } from "react-router-dom";
import { Link } from "react-router-dom";
import axios from "axios";
import { Eye, EyeOff, ShieldCheck } from "lucide-react";

const adminAPI = axios.create({
  baseURL:
    import.meta.env.VITE_API_BASE_URL ||
    "http://127.0.0.1:8000/api/",
  withCredentials: true,
  headers: {
    "Content-Type": "application/json",
  },
});

export default function AdminLogin() {
    const navigate = useNavigate();
    useEffect(() => {
  const token = localStorage.getItem("admin_access_token");

  if (token) {
    navigate("/admin/dashboard", { replace: true });
  }
}, [navigate]);
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError("");

    try {
      // Step 1: Authenticate credentials
      const response = await adminAPI.post("accounts/login/", {
        username,
        password,
      });

      const access = response.data.access;

      // Step 2: Verify staff permission
      const profile = await adminAPI.get("accounts/profile/", {
        headers: {
          Authorization: `Bearer ${access}`,
        },
      });

      if (!profile.data.is_staff) {
        setError("You are not authorized to access the admin portal.");
        return;
      }

     // Step 3: Store admin tokens separately
localStorage.setItem("admin_access_token", access);
localStorage.setItem("admin_refresh_token", response.data.refresh);

// Step 4: Open React Admin Dashboard
console.log("ADMIN LOGIN SUCCESS");
console.log("Admin token:", localStorage.getItem("admin_access_token"));
console.log("Redirecting to:", "/admin/dashboard");
navigate("/admin/dashboard");
    } catch (err) {
      setError(
        err.response?.data?.detail ||
        err.response?.data?.error ||
        "Invalid admin credentials or access denied."
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <main style={{
      minHeight: "100vh",
      background: "#0b0b0b",
      color: "#f4efe5",
      display: "grid",
      placeItems: "center",
      padding: "20px"
    }}>
      <form onSubmit={handleSubmit} style={{
        width: "100%",
        maxWidth: "400px",
        padding: "40px",
        background: "#141414",
        border: "1px solid #d6b77a55",
        boxSizing: "border-box"
      }}>
        <Link to="/" style={{
          color: "#aaa49a",
          fontSize: "13px",
          textDecoration: "none"
        }}>
          ← Back to website
        </Link>

        <div style={{ textAlign: "center", margin: "35px 0" }}>
          <ShieldCheck size={38} color="#d6b77a" />

          <h1 style={{ fontWeight: 500 }}>
            Admin Portal
            <span style={{ color: "#d6b77a" }}>.</span>
          </h1>

          <p style={{ color: "#aaa49a", fontSize: "13px" }}>
            Authorized administration only
          </p>
        </div>

        <label>Admin Username</label>
        <input
          style={fieldStyle}
          value={username}
          onChange={(e) => setUsername(e.target.value)}
          autoComplete="username"
          required
        />

        <label>Admin Password</label>

        <div style={{ position: "relative" }}>
          <input
            style={{ ...fieldStyle, paddingRight: "45px" }}
            type={showPassword ? "text" : "password"}
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            autoComplete="current-password"
            required
          />

          <button
            type="button"
            onClick={() => setShowPassword(!showPassword)}
            style={eyeStyle}
          >
            {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
          </button>
        </div>

        {error && (
          <p style={{ color: "#ff7777", fontSize: "12px" }}>
            {error}
          </p>
        )}

        <button
          type="submit"
          disabled={loading}
          style={{
            width: "100%",
            padding: "15px",
            marginTop: "25px",
            background: "#d6b77a",
            border: "none",
            fontWeight: 700,
            cursor: loading ? "not-allowed" : "pointer"
          }}
        >
          {loading ? "VERIFYING..." : "ADMIN SIGN IN"}
        </button>
      </form>
    </main>
  );
}

const fieldStyle = {
  display: "block",
  boxSizing: "border-box",
  width: "100%",
  padding: "13px",
  margin: "9px 0 22px",
  background: "#0b0b0b",
  border: "1px solid #ffffff30",
  color: "#fff",
  outline: "none",
  width: "100%"
};

const eyeStyle = {
  position: "absolute",
  right: "12px",
  top: "10px",
  background: "none",
  border: "none",
  color: "#d6b77a",
  cursor: "pointer"
};
