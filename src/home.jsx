import { useState, useEffect } from "react";
import { Link, useNavigate } from "react-router-dom";
import api from "./api/axios";
import "./index.css";

function Home() {
  const [notices, setNotices]           = useState([]);
  const [isAuthenticated, setIsAuthenticated] = useState(
    !!localStorage.getItem("access_token")
  );
  const navigate = useNavigate();

  useEffect(() => {
    api.get("notices/")
      .then((res) => setNotices(res.data))
      .catch((err) => console.error("Failed to load notices:", err));
  }, []);

  const handleLogout = () => {
    localStorage.removeItem("access_token");
    localStorage.removeItem("refresh_token");
    setIsAuthenticated(false);
  };

  return (
    <div>
      {/* ── Navbar ─────────────────────────────── */}
      <nav className="navbar">
        <a href="#home" className="navbar-logo">KITS</a>

        <div className="navbar-menu">
          <a href="#home">Home</a>
          <a href="#about">About</a>
          <a href="#notices">Notices</a>

          {isAuthenticated ? (
            <button className="logout-btn" onClick={handleLogout}>
              Logout
            </button>
          ) : (
            <Link to="/login">Login</Link>
          )}

          <button
            className="toggle-btn"
            onClick={() => document.body.classList.toggle("dark")}
            aria-label="Toggle dark mode"
          >
            🌙
          </button>
        </div>
      </nav>

      {/* ── Hero ───────────────────────────────── */}
      <section className="hero-section" id="home">
        <div className="hero-text fade-in">
          <h1>Welcome to Kakatiya Institute of Technology and Science</h1>
          <p>Building excellence in technical education and innovation.</p>
          {!isAuthenticated && (
            <button
              className="hero-cta"
              onClick={() => navigate("/login")}
            >
              Student / Faculty Login →
            </button>
          )}
        </div>
      </section>

      {/* ── Notices ────────────────────────────── */}
      <section id="notices">
        <h2 className="section-title">Recent Notices</h2>
        <div style={{ width: "80%", margin: "auto" }}>
          {notices.length === 0 && <p style={{ textAlign: "center" }}>No notices at the moment.</p>}
          {notices.map((item) => (
            <div className="notice-card" key={item.id}>
              <h3>{item.title}</h3>
              <p>{item.description}</p>
              <small style={{ color: "#666" }}>
                {new Date(item.created_at).toLocaleDateString()}
              </small>
            </div>
          ))}
        </div>
      </section>

      {/* ── About ──────────────────────────────── */}
      <section id="about">
        <h2 className="section-title">About Us</h2>
        <p style={{ textAlign: "center", margin: "0 20%", lineHeight: 1.8 }}>
          Kakatiya Institute of Technology and Science is dedicated to excellence
          in engineering education and research. We provide a dynamic learning
          environment and strong industry connections.
        </p>
      </section>

      {/* ── Footer ─────────────────────────────── */}
      <footer className="footer" id="contact">
        <p>&copy; {new Date().getFullYear()} Kakatiya Institute of Technology and Science</p>
        <p>Email: info@kits.ac.in | Phone: +91 9876543210</p>
      </footer>
    </div>
  );
}

export default Home;   // ← was incorrectly "export default App"
