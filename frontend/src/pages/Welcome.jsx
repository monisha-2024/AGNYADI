
import { useNavigate } from "react-router-dom";
import { ShoppingBag, ShieldCheck } from "lucide-react";
import "./Welcome.css";

export default function Welcome() {
  const navigate = useNavigate();

  return (
    <main className="welcome-page">
      <div className="welcome-content">
        <h1>AGNYADI</h1>
        <p className="welcome-tagline">THE WORLD, DISCOVERED</p>

        <h2>Welcome</h2>
        <p>Select how you want to continue</p>

        <div className="welcome-options">
          <button onClick={() => navigate("/login")}>
            <ShoppingBag size={28} />
            <span>BUYER LOGIN</span>
            <small>Explore products and restaurants</small>
          </button>

          <button onClick={() => navigate("/secure-admin")}>
            <ShieldCheck size={28} />
            <span>ADMIN LOGIN</span>
            <small>Access administration portal</small>
          </button>
        </div>
      </div>
    </main>
  );
}
