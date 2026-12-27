
import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { loginUser } from "../services/authService";
import { Eye, EyeOff, ArrowLeft } from "lucide-react";
import "./Login.css";

export default function Login() {
  const navigate = useNavigate();

  const [form, setForm] = useState({
    username: "",
    password: "",
  });

  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError("");

    try {
      await loginUser(form);
      navigate("/account");
    } catch (err) {
      setError(
        err.response?.data?.detail ||
        "Invalid username or password. Please try again."
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <main className="simple-login">
      <Link to="/" className="simple-back">
        <ArrowLeft size={17} /> Back to home
      </Link>

      <section className="simple-login-card">
        <Link to="/" className="simple-brand">
          AGNYADI<span>.</span>
        </Link>

        <p className="simple-eyebrow">BUYER ACCOUNT</p>

        <h1>Welcome Back<span>.</span></h1>

        <p className="simple-subtitle">
          Sign in to your AGNYADI account.
        </p>

        <form onSubmit={handleSubmit}>
          <div className="simple-field">
            <label htmlFor="username">Username</label>
            <input
              id="username"
              type="text"
              value={form.username}
              onChange={(e) =>
                setForm({ ...form, username: e.target.value })
              }
              placeholder="Enter your username"
              autoComplete="username"
              required
            />
          </div>

          <div className="simple-field">
            <label htmlFor="password">Password</label>

            <div className="simple-password">
              <input
                id="password"
                type={showPassword ? "text" : "password"}
                value={form.password}
                onChange={(e) =>
                  setForm({ ...form, password: e.target.value })
                }
                placeholder="Enter your password"
                autoComplete="current-password"
                required
              />

              <button
                type="button"
                onClick={() => setShowPassword(!showPassword)}
                aria-label="Toggle password visibility"
              >
                {showPassword ? <EyeOff size={19} /> : <Eye size={19} />}
              </button>
            </div>
          </div>

          {error && <p className="simple-error">{error}</p>}

          <button
            type="submit"
            className="simple-submit"
            disabled={loading}
          >
            {loading ? "Signing in..." : "SIGN IN"}
          </button>
        </form>

        <div className="simple-register">
          Don't have an account?
          <Link to="/register"> Create Account</Link>
        </div>

        <p className="simple-footer">
          © 2026 AGNYADI · ALL RIGHTS RESERVED
        </p>
      </section>
    </main>
  );
}
