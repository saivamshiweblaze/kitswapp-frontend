import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import api from "../../api/axios";
import DashboardLayout from "../../components/dashboardlayout";
import "../../design_system.css";

const TYPE_MAP   = { NOTES:"📝 Notes", ASSIGNMENT:"📋 Assignment", TUTORIAL:"🎯 Tutorial", PREVIOUS:"📜 Previous Papers" };
const TYPE_BADGE = { NOTES:"ds-badge-info", ASSIGNMENT:"ds-badge-warn", TUTORIAL:"ds-badge-success", PREVIOUS:"ds-badge-navy" };

import { BASE_URL } from "../../api/axios";
const BASE = BASE_URL.replace("/api/", "");

export default function StudentMaterials() {
  const [materials, setMaterials] = useState([]);
  const [filter, setFilter]       = useState("ALL");
  const [error, setError]         = useState("");
  const navigate = useNavigate();

  useEffect(() => {
    api.get("student/materials/")
      .then(r => setMaterials(r.data.materials || []))
      .catch(() => setError("Failed to load materials."));
  }, []);

  const filtered = filter === "ALL" ? materials : materials.filter(m => m.material_type === filter);

  const navItems = [
    { label: "← Dashboard", active: false, onClick: () => navigate("/student/dashboard") },
    { label: "Materials",   active: true,  onClick: () => {} },
  ];

  return (
    <DashboardLayout title="Study Materials" navItems={navItems}>
      {error && <div className="ds-alert ds-alert-error">{error}</div>}

      <div style={{ display: "flex", gap: 8, flexWrap: "wrap", marginBottom: 24 }}>
        {["ALL", "NOTES", "ASSIGNMENT", "TUTORIAL", "PREVIOUS"].map(t => (
          <button key={t} onClick={() => setFilter(t)}
            className={"ds-btn ds-btn-sm " + (filter === t ? "ds-btn-primary" : "ds-btn-ghost")}>
            {t === "ALL" ? "All" : TYPE_MAP[t]}
          </button>
        ))}
      </div>

      {filtered.length === 0 && !error && (
        <div style={{ textAlign:"center", padding:"60px 20px", color:"var(--slate)" }}>
          <div style={{ fontSize:48, marginBottom:12 }}>📁</div>
          <div style={{ fontSize:16, fontWeight:600, color:"var(--navy)", marginBottom:4 }}>No materials yet</div>
          <div style={{ fontSize:13 }}>Your faculty will upload study materials here.</div>
        </div>
      )}

      <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill,minmax(300px,1fr))", gap: 16 }} className="ds-stagger">
        {filtered.map(m => (
          <div key={m.id} className="ds-card" style={{ padding: 20, display: "flex", flexDirection: "column", gap: 12 }}>
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start" }}>
              <div style={{ fontWeight: 600, fontSize: 14, color: "var(--navy)", flex: 1 }}>{m.title}</div>
              <span className={"ds-badge " + TYPE_BADGE[m.material_type]}>{TYPE_MAP[m.material_type]}</span>
            </div>
            <div style={{ fontSize: 12, color: "var(--slate)" }}>📚 {m.course_name}</div>
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
              <div style={{ fontSize: 11, color: "var(--slate-light)" }}>
                🕐 {new Date(m.created_at).toLocaleDateString("en-IN", { year: "numeric", month: "short", day: "numeric" })}
              </div>
              <a href={m.file.startsWith("http") ? m.file : BASE + m.file}
                download={m.title}
                target="_blank"
                rel="noreferrer"
                className="ds-btn ds-btn-gold ds-btn-sm"
                onClick={e => e.stopPropagation()}>
                ⬇ Download
              </a>
            </div>
          </div>
        ))}
      </div>
    </DashboardLayout>
  );
}
