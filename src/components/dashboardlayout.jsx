import { useNavigate, useLocation } from "react-router-dom";
import { jwtDecode } from "jwt-decode";
import "../design_system.css";

const ICONS = {
  "overview":        "⊞",
  "dashboard":       "⊞",
  "← dashboard":     "←",
  "faculty":         "👨‍🏫",
  "upload faculty":  "📤",
  "students":        "🎓",
  "classes":         "🏛️",
  "courses":         "📚",
  "timetable":       "🗓️",
  "notices":         "📢",
  "attendance":      "✅",
  "marks":           "📊",
  "materials":       "📁",
  "profile":         "👤",
  "internals":       "📝",
  "projects":        "🗂️",
  "inbox":           "📬",
  "media":           "🖼️",
  "results entry":   "📋",
  "internals view":  "📊",
  "results":         "🏆",
  "change password": "🔐",
  "add user":        "➕",
};

export default function DashboardLayout({ title, navItems = [], children }) {
  const navigate = useNavigate();
  const location = useLocation();
  let username = "User", role = "";
  try {
    const d = jwtDecode(localStorage.getItem("access_token") || "");
    username = d.username || d.user_id || "User";
    role     = d.role || "";
  } catch {}

  const handleLogout = () => {
    localStorage.removeItem("access_token");
    localStorage.removeItem("refresh_token");
    navigate("/login", { replace: true });
  };

  // Determine profile and change-password routes
  const roleSlug = role.replace("_", "-");
  const profilePath  = `/${roleSlug}/profile`;
  const changePwdPath = `/${roleSlug}/change-password`;

  return (
    <div className="ds-shell">
      <aside className="ds-sidebar">
        <div className="ds-sidebar-inner">
          {/* Brand */}
          <div className="ds-brand">
            <div className="ds-brand-logo">
              <div style={{
                width: 36, height: 36,
                background: "linear-gradient(135deg, #c9a84c, #e8c97a)",
                borderRadius: 10,
                display: "flex", alignItems: "center", justifyContent: "center",
                fontSize: 18, flexShrink: 0,
              }}>🎓</div>
              <span className="ds-brand-name">KITSW</span>
            </div>
            <div className="ds-brand-sub">Academic Portal</div>
          </div>

          {/* User chip */}
          <div className="ds-user-chip">
            <div className="ds-user-avatar">{(username[0] || "U").toUpperCase()}</div>
            <div>
              <div className="ds-user-name">{username}</div>
              <div className="ds-user-role">{role.replace("_", " ")}</div>
            </div>
          </div>

          {/* Nav */}
          <nav className="ds-nav">
            <div className="ds-nav-section">Navigation</div>
            {navItems.map((item) => {
              // Determine active: explicit prop OR current path matches
              const isActive = item.active != null
                ? item.active
                : (item.path && location.pathname === item.path);
              return (
                <button
                  key={item.label}
                  className={"ds-nav-item" + (isActive ? " active" : "")}
                  onClick={item.onClick}
                >
                  <span className="ds-nav-icon">
                    {ICONS[item.label.toLowerCase()] || "◦"}
                  </span>
                  {item.label}
                  {item.badge ? (
                    <span className="ds-nav-badge">{item.badge}</span>
                  ) : null}
                </button>
              );
            })}
          </nav>

          {/* Quick links at bottom */}
          <div style={{ padding: "0 12px 8px" }}>
            <div className="ds-nav-section" style={{ paddingTop: 0 }}>Account</div>
            <button
              className={"ds-nav-item" + (location.pathname === changePwdPath ? " active" : "")}
              onClick={() => navigate(changePwdPath)}
            >
              <span className="ds-nav-icon">🔐</span>
              Change Password
            </button>
            <button
              className={"ds-nav-item" + (location.pathname === profilePath ? " active" : "")}
              onClick={() => navigate(profilePath)}
            >
              <span className="ds-nav-icon">👤</span>
              Profile
            </button>
          </div>

          {/* Logout */}
          <div className="ds-logout">
            <button className="ds-logout-btn" onClick={handleLogout}>
              <span>🚪</span> Sign Out
            </button>
          </div>
        </div>
      </aside>

      <main className="ds-main">
        <header className="ds-topbar">
          <h1 className="ds-topbar-title">{title}</h1>
          <div className="ds-topbar-actions">
            <button
              className="ds-topbar-btn"
              onClick={() => navigate(profilePath)}
              title="Profile"
            >👤</button>
            <button className="ds-topbar-btn" onClick={handleLogout} title="Logout">
              🚪
            </button>
          </div>
        </header>
        <div className="ds-content">{children}</div>
      </main>
    </div>
  );
}
