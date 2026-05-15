import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import api from "../../api/axios";
import DashboardLayout from "../../components/dashboardlayout";
import "../../design_system.css";

const STATUS_BADGE = { pending: "ds-badge-warn", approved: "ds-badge-success", rejected: "ds-badge-danger" };
const STATUS_LABEL = { pending: "⏳ Pending", approved: "✓ Approved", rejected: "✗ Rejected" };

export default function HODProjects() {
  const [projects, setProjects]   = useState([]);
  const [filter, setFilter]       = useState("all");
  const [selected, setSelected]   = useState(null);
  const [notes, setNotes]         = useState("");
  const [msg, setMsg]             = useState({ text: "", type: "" });
  const navigate = useNavigate();

  const load = () => {
    const q = filter === "all" ? "" : `?status=${filter}`;
    api.get(`projects/${q}`).then(r => setProjects(r.data)).catch(() => {});
  };

  useEffect(() => { load(); }, [filter]);

  const action = async (id, status, publish) => {
    try {
      const payload = {};
      if (status)  payload.status       = status;
      if (publish !== undefined) payload.is_published = publish;
      if (notes)   payload.hod_notes    = notes;
      await api.patch(`projects/${id}/`, payload);
      setMsg({ text: `Project ${status || (publish ? "published" : "unpublished")}.`, type: "success" });
      setNotes("");
      setSelected(null);
      load();
    } catch { setMsg({ text: "Action failed.", type: "error" }); }
  };

  const del = async id => {
    if (!window.confirm("Delete this project?")) return;
    await api.delete(`projects/${id}/`);
    setSelected(null);
    load();
  };

  const navItems = [
    { label: "← Dashboard", active: false, onClick: () => navigate("/hod/dashboard") },
    { label: "Projects",     active: true,  onClick: () => {} },
  ];

  const filtered = filter === "all" ? projects : projects.filter(p => p.status === filter);

  return (
    <DashboardLayout title="Project Submissions" navItems={navItems}>
      {msg.text && <div className={"ds-alert ds-alert-" + msg.type} style={{ marginBottom: 16 }}>{msg.text}</div>}

      {/* Filter tabs */}
      <div style={{ display: "flex", gap: 8, marginBottom: 24, flexWrap: "wrap" }}>
        {[["all","All"],["pending","Pending"],["approved","Approved"],["rejected","Rejected"]].map(([v, l]) => (
          <button key={v} className={"ds-btn ds-btn-sm " + (filter === v ? "ds-btn-primary" : "ds-btn-ghost")}
            onClick={() => setFilter(v)}>
            {l} {v !== "all" && <span className={"ds-badge " + STATUS_BADGE[v]} style={{ marginLeft: 4 }}>{projects.filter(p => p.status === v).length}</span>}
          </button>
        ))}
      </div>

      <div style={{ display: "grid", gridTemplateColumns: selected ? "1fr 380px" : "1fr", gap: 20 }}>
        {/* List */}
        <div>
          {projects.length === 0 && <div className="ds-alert ds-alert-info">No project submissions yet.</div>}
          <div style={{ display: "flex", flexDirection: "column", gap: 12 }}>
            {filtered.map(p => (
              <div key={p.id} onClick={() => { setSelected(p); setNotes(p.hod_notes || ""); }}
                style={{ background: "white", border: "1.5px solid " + (selected?.id === p.id ? "var(--navy)" : "var(--border)"),
                  borderRadius: 14, padding: 20, cursor: "pointer", transition: "all .2s" }}>
                <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", gap: 10, flexWrap: "wrap" }}>
                  <div style={{ flex: 1 }}>
                    <div style={{ fontFamily: "'Playfair Display',serif", fontSize: 16, fontWeight: 700, color: "var(--navy)", marginBottom: 4 }}>{p.title}</div>
                    <div style={{ fontSize: 12, color: "var(--slate)", marginBottom: 8 }}>
                      👤 {p.submitted_by_name} ({p.submitted_by_roll}) · 🏛️ {p.class_name || "—"} · 📅 {new Date(p.created_at).toLocaleDateString()}
                    </div>
                    <div style={{ fontSize: 13, color: "var(--slate)", lineHeight: 1.5, display: "-webkit-box", WebkitLineClamp: 2, WebkitBoxOrient: "vertical", overflow: "hidden" }}>{p.description}</div>
                    {p.team_members && <div style={{ fontSize: 12, color: "var(--slate)", marginTop: 6 }}>👥 {p.team_members}</div>}
                  </div>
                  <div style={{ display: "flex", flexDirection: "column", gap: 6, alignItems: "flex-end" }}>
                    <span className={"ds-badge " + STATUS_BADGE[p.status]}>{STATUS_LABEL[p.status]}</span>
                    {p.is_published && <span className="ds-badge ds-badge-info">🌐 Published</span>}
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Detail panel */}
        {selected && (
          <div style={{ background: "white", borderRadius: 14, border: "1px solid var(--border)", padding: 22, height: "fit-content", position: "sticky", top: 20 }}>
            <div style={{ display: "flex", justifyContent: "space-between", marginBottom: 16 }}>
              <div style={{ fontFamily: "'Playfair Display',serif", fontSize: 16, fontWeight: 700, color: "var(--navy)" }}>Review Project</div>
              <button onClick={() => setSelected(null)} style={{ background: "none", border: "none", cursor: "pointer", fontSize: 18, color: "var(--slate)" }}>✕</button>
            </div>

            <div style={{ fontSize: 14, fontWeight: 700, color: "var(--navy)", marginBottom: 4 }}>{selected.title}</div>
            <div style={{ fontSize: 12, color: "var(--slate)", marginBottom: 12 }}>by {selected.submitted_by_name} · {new Date(selected.created_at).toLocaleDateString()}</div>
            <div style={{ fontSize: 13, color: "var(--navy)", lineHeight: 1.7, marginBottom: 12 }}>{selected.description}</div>

            {selected.team_members && (
              <div style={{ fontSize: 12, color: "var(--slate)", marginBottom: 8 }}>👥 Team: {selected.team_members}</div>
            )}
            {selected.link && (
              <a href={selected.link} target="_blank" rel="noreferrer" style={{ fontSize: 12, color: "var(--info)" }}>🔗 {selected.link}</a>
            )}
            {selected.file && (
              <div style={{ marginTop: 8 }}>
                <a href={selected.file} target="_blank" rel="noreferrer" className="ds-btn ds-btn-ghost ds-btn-sm">📎 Download File</a>
              </div>
            )}

            <div style={{ margin: "16px 0" }}>
              <label className="ds-label">HOD Notes</label>
              <textarea className="ds-textarea" rows={3} value={notes} onChange={e => setNotes(e.target.value)} placeholder="Add notes for the student…" />
            </div>

            <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
              {selected.status === "pending" && (
                <>
                  <button className="ds-btn ds-btn-primary" onClick={() => action(selected.id, "approved")}>✓ Approve</button>
                  <button className="ds-btn ds-btn-danger" onClick={() => action(selected.id, "rejected")}>✗ Reject</button>
                </>
              )}
              {selected.status === "approved" && (
                <button className="ds-btn ds-btn-gold" onClick={() => action(selected.id, undefined, !selected.is_published)}>
                  {selected.is_published ? "🔒 Unpublish" : "🌐 Publish to Students"}
                </button>
              )}
              {notes !== selected.hod_notes && (
                <button className="ds-btn ds-btn-ghost" onClick={() => action(selected.id, undefined, undefined)}>💾 Save Notes</button>
              )}
              <button className="ds-btn ds-btn-danger ds-btn-sm" onClick={() => del(selected.id)}>🗑 Delete</button>
            </div>
          </div>
        )}
      </div>
    </DashboardLayout>
  );
}
