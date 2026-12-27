
import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { registerUser } from "../services/authService";

export default function Register() {
  const navigate = useNavigate();

  const [form, setForm] = useState({
    username: "",
    email: "",
    password: "",
    confirmPassword: "",
  });

  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const handleChange = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");

    if (form.password !== form.confirmPassword) {
      setError("Passwords do not match.");
      return;
    }

    if (form.password.length < 8) {
      setError("Password must contain at least 8 characters.");
      return;
    }

    try {
      setLoading(true);

      await registerUser({
        username: form.username.trim(),
        email: form.email.trim(),
        password: form.password,
      });

      navigate("/login", {
        state: { message: "Account created successfully. Please sign in." },
      });
    } catch (err) {
     const data = err.response?.data;

let message = "Unable to create your account. Please try again.";

if (typeof data === "object" && data !== null) {
  message = Object.values(data)
    .flat()
    .join(" ");
} else if (err.response?.status === 404) {
  message = "Registration API not found. Please check the Django URL configuration.";
} else if (typeof data === "string") {
  message = "Server returned an unexpected response. Please check the backend.";
}

setError(message);
    } finally {
      setLoading(false);
    }
  };

  const inputClass =
    "w-full h-[50px] px-4 rounded-lg border border-[#343434] bg-[#171717] text-white text-sm outline-none transition focus:border-[#c9aa70] placeholder:text-[#777]";

  return (
    <main className="min-h-screen bg-[#0b0b0b] text-white flex items-center justify-center px-5 py-12">
      <div className="w-full max-w-[430px]">

        <Link to="/" className="text-sm text-[#aaa] hover:text-[#d6b77a]">
          ← Back to AGNYADI
        </Link>

        <div className="mt-9 mb-8">
          <p className="text-[#d6b77a] text-xs tracking-[0.3em] font-semibold">
            AGNYADI
          </p>

          <h1 className="text-3xl font-semibold mt-4 tracking-tight">
            Create your account
          </h1>

          <p className="text-sm text-[#999] mt-2">
            Join AGNYADI and discover something exceptional.
          </p>
        </div>

        <form
          onSubmit={handleSubmit}
          className="space-y-5"
        >
          <div>
            <label className="block text-sm text-[#ddd] mb-2">
              Username
            </label>
            <input
              type="text"
              name="username"
              value={form.username}
              onChange={handleChange}
              placeholder="Enter your username"
              className={inputClass}
              autoComplete="username"
              required
            />
          </div>

          <div>
            <label className="block text-sm text-[#ddd] mb-2">
              Email address
            </label>
            <input
              type="email"
              name="email"
              value={form.email}
              onChange={handleChange}
              placeholder="Enter your email"
              className={inputClass}
              autoComplete="email"
              required
            />
          </div>

          <div>
            <label className="block text-sm text-[#ddd] mb-2">
              Password
            </label>
            <input
              type="password"
              name="password"
              value={form.password}
              onChange={handleChange}
              placeholder="Minimum 8 characters"
              className={inputClass}
              autoComplete="new-password"
              required
              minLength={8}
            />
          </div>

          <div>
            <label className="block text-sm text-[#ddd] mb-2">
              Confirm password
            </label>
            <input
              type="password"
              name="confirmPassword"
              value={form.confirmPassword}
              onChange={handleChange}
              placeholder="Re-enter your password"
              className={inputClass}
              autoComplete="new-password"
              required
            />
          </div>

          {error && (
            <p className="text-sm text-red-400 bg-red-400/10 border border-red-400/20 rounded-lg p-3">
              {error}
            </p>
          )}

          <button
            type="submit"
            disabled={loading}
            className="w-full h-[50px] rounded-lg bg-[#d6b77a] text-[#111] font-semibold text-sm hover:bg-[#e4c991] transition disabled:opacity-60 disabled:cursor-not-allowed"
          >
            {loading ? "Creating account..." : "Create account"}
          </button>
        </form>

        <p className="text-center text-sm text-[#999] mt-8">
          Already have an account?{" "}
          <Link
            to="/login"
            className="text-[#d6b77a] font-medium hover:underline"
          >
            Sign in
          </Link>
        </p>

        <p className="text-center text-xs text-[#666] mt-10">
          © 2026 AGNYADI All rights reserved.
        </p>
      </div>
    </main>
  );
}
