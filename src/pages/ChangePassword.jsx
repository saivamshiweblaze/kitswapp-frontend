import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { jwtDecode } from "jwt-decode";
import api from "../api/axios";
import DashboardLayout from "../components/dashboardlayout";
import "../design_system.css";

export default function ChangePassword() {
  const [oldPwd, setOldPwd]   = useState("");
  const [newPwd, setNewPwd]   = useState("");
  const [conPwd, setConPwd]   = useState("");
  const [err, setErr]         = useState("");
  const [ok, setOk]           = useState("");
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();

  // Get role to build correct nav + redirect
  let role = "student";
  try { role = jwtDecode(localStorage.getItem("access_token") || "").role || "student"; } catch {}
  const roleSlug  = role.replace("_", "-");
  const dashRoute = `/${roleSlug}/dashboard`;

  const navItems = [
    { label: "← Dashboard",     onClick: () => navigate(dashRoute) },
    { label: "Change Password",  active: true, onClick: () => {} },
  ];

  const handle = async e => {
    e.preventDefault();
    setErr(""); setOk("");
    if (newPwd !== conPwd) { setErr("Passwords do not match."); return; }
    if (newPwd.length < 8)  { setErr("Password must be at least 8 characters."); return; }
    if (newPwd === oldPwd)  { setErr("New password must be different from current password."); return; }
    setLoading(true);
    try {
      await api.post("change-password/", { old_password: oldPwd, new_password: newPwd });
      setOk("Password changed successfully! Redirecting to login…");
      setOldPwd(""); setNewPwd(""); setConPwd("");
      localStorage.removeItem("access_token");
      localStorage.removeItem("refresh_token");
      setTimeout(() => navigate("/login"), 2000);
    } catch (e) {
      const data = e.response?.data;
      setErr(
        data?.old_password?.[0] ||
        data?.new_password?.[0] ||
        data?.detail ||
        data?.error ||
        "Failed to change password. Please try again."
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <DashboardLayout title="Change Password" navItems={navItems}>
      <div style={{ maxWidth: 500 }}>
        {/* Header card */}
        <div style={{
          background: "linear-gradient(135deg, var(--navy), var(--navy-mid))",
          borderRadius: "var(--radius-xl)",
          padding: "28px 28px 24px",
          marginBottom: 24,
          position: "relative",
          overflow: "hidden",
        }}>
          <div style={{
            position: "absolute", top: -30, right: -30,
            width: 140, height: 140,
            background: "radial-gradient(circle,rgba(201,168,76,.18) 0%,transparent 70%)",
          }} />
          <div style={{ position: "relative", zIndex: 1, display: "flex", alignItems: "center", gap: 16 }}>
            <div style={{
              width: 52, height: 52, borderRadius: 14,
              background: "linear-gradient(135deg,#c9a84c,#e8c97a)",
              display: "flex", alignItems: "center", justifyContent: "center",
              fontSize: 24, flexShrink: 0,
            }}>🔐</div>
            <div>
              <div style={{ fontFamily: "var(--font-display)", fontSize: 20, fontWeight: 700, color: "#fff" }}>
                Change Password
              </div>
              <div style={{ fontSize: 13, color: "rgba(255,255,255,.5)", marginTop: 3 }}>
                Your new password must be at least 8 characters
              </div>
            </div>
          </div>
        </div>

        <div className="ds-card ds-card-body">
          {err && <div className="ds-alert ds-alert-error" style={{ marginBottom: 18 }}>⚠ {err}</div>}
          {ok  && <div className="ds-alert ds-alert-success" style={{ marginBottom: 18 }}>✓ {ok}</div>}

          <form onSubmit={handle} className="ds-form">
            <div>
              <label className="ds-label">Current Password</label>
              <input
                className="ds-input"
                type="password"
                value={oldPwd}
                onChange={e => setOldPwd(e.target.value)}
                required
                autoComplete="current-password"
                placeholder="Enter your current password"
              />
            </div>
            <div>
              <label className="ds-label">New Password</label>
              <input
                className="ds-input"
                type="password"
                value={newPwd}
                onChange={e => setNewPwd(e.target.value)}
                required
                autoComplete="new-password"
                placeholder="Minimum 8 characters"
              />
            </div>
            <div>
              <label className="ds-label">Confirm New Password</label>
              <input
                className="ds-input"
                type="password"
                value={conPwd}
                onChange={e => setConPwd(e.target.value)}
                required
                autoComplete="new-password"
                placeholder="Repeat your new password"
              />
              {newPwd && conPwd && newPwd !== conPwd && (
                <div style={{ fontSize: 12, color: "var(--danger)", marginTop: 5 }}>
                  ✗ Passwords do not match
                </div>
              )}
              {newPwd && conPwd && newPwd === conPwd && conPwd.length >= 8 && (
                <div style={{ fontSize: 12, color: "var(--success)", marginTop: 5 }}>
                  ✓ Passwords match
                </div>
              )}
            </div>

            <button
              className="ds-btn ds-btn-primary"
              type="submit"
              disabled={loading}
              style={{ alignSelf: "flex-start", minWidth: 180 }}
            >
              {loading
                ? <><span className="ds-spinner" /> Saving…</>
                : "🔐 Update Password"
              }
            </button>
          </form>
        </div>

        <div className="ds-alert ds-alert-info" style={{ marginTop: 16 }}>
          💡 After changing your password, you will be signed out and redirected to login.
        </div>
      </div>
    </DashboardLayout>
  );
}
