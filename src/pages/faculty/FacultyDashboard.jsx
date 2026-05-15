import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import api, { BASE_URL } from "../../api/axios";
import DashboardLayout from "../../components/dashboardlayout";
import StudentGrid from "../hod/StudentGrid";
import "../../design_system.css";

export default function FacultyDashboard() {
  const [courses, setCourses]   = useState([]);
  const [selected, setSelected] = useState("");
  const [attendance, setAtt]    = useState([]);
  const [materials, setMats]    = useState([]);
  const [courseInfo, setInfo]   = useState(null);
  const [loading, setLoading]   = useState(true);
  const [view, setView]         = useState("courses");
  const navigate = useNavigate();

  useEffect(() => {
    api.get("faculty/sessions/").then(r => setCourses(r.data)).catch(() => {}).finally(() => setLoading(false));
  }, []);

  useEffect(() => {
    if (!selected) return;
    api.get("faculty/attendance/?course=" + selected).then(r => { setAtt(r.data.records || []); setInfo(r.data.course); });
    api.get("faculty/materials/?course=" + selected).then(r => setMats(r.data || []));
  }, [selected]);

  const navItems = [
    { label: "Overview",   active: view === "courses",   onClick: () => setView("courses")   },
    { label: "Students",   active: view === "students",  onClick: () => setView("students")  },
    { label: "Attendance", active: false,                onClick: () => navigate("/faculty/attendance") },
    { label: "Internals",  active: false,                onClick: () => navigate("/faculty/internals")  },
    { label: "Marks",      active: false,                onClick: () => navigate("/faculty/marks")      },
    { label: "Materials",  active: false,                onClick: () => navigate("/faculty/materials")  },
    { label: "Profile",    active: false,                onClick: () => navigate("/faculty/profile")    },
  ];

  const avgAtt = attendance.length ? (attendance.reduce((s, a) => s + a.percentage, 0) / attendance.length).toFixed(1) : null;
  const lowAtt = attendance.filter(a => a.percentage < 75).length;

  return (
    <DashboardLayout title="Faculty Dashboard" navItems={navItems}>
      {/* Students view */}
      {view === "students" && <StudentGrid />}

      {/* Courses overview */}
      {view === "courses" && (
        loading ? (
          <div style={{ display: "grid", gap: 16, gridTemplateColumns: "repeat(4,1fr)" }}>
            {[1, 2, 3, 4].map(i => <div key={i} className="ds-skeleton" style={{ height: 100, borderRadius: 18 }} />)}
          </div>
        ) : (
          <>
            {/* Course pills */}
            <div className="ds-section">
              <div className="ds-section-header">
                <div>
                  <div className="ds-section-title">Your Courses</div>
                  <div className="ds-section-sub">Select a course to view details</div>
                </div>
              </div>
              <div style={{ display: "flex", gap: 10, flexWrap: "wrap" }} className="ds-stagger">
                {courses.length === 0 && <div className="ds-alert ds-alert-info">No courses assigned yet.</div>}
                {courses.map(c => (
                  <button key={c.id} onClick={() => setSelected(String(c.id))}
                    style={{
                      padding: "12px 20px", borderRadius: 12,
                      border: "1.5px solid " + (selected === String(c.id) ? "var(--navy)" : "var(--border)"),
                      background: selected === String(c.id) ? "var(--navy)" : "var(--white)",
                      color: selected === String(c.id) ? "white" : "var(--navy)",
                      cursor: "pointer", fontFamily: "var(--font-body)", fontSize: 13, fontWeight: 500,
                      transition: "all .2s", boxShadow: selected === String(c.id) ? "var(--shadow-md)" : "var(--shadow-sm)",
                      textAlign: "left",
                    }}>
                    <div style={{ fontWeight: 700, fontFamily: "monospace", fontSize: 12, opacity: .8 }}>{c.code}</div>
                    <div style={{ fontWeight: 500 }}>{c.name}</div>
                    <div style={{ fontSize: 11, opacity: .6, marginTop: 2 }}>{c.class_name}</div>
                  </button>
                ))}
              </div>
            </div>

            {selected && (
              <>
                <div className="ds-stat-grid ds-stagger">
                  {[
                    { c: "navy",  icon: "👥", val: attendance.length, label: "Students"       },
                    { c: "gold",  icon: "✅", val: avgAtt ? avgAtt + "%" : "—", label: "Avg Attendance" },
                    { c: "red",   icon: "⚠️", val: lowAtt,            label: "Below 75%"      },
                    { c: "green", icon: "📁", val: materials.length,  label: "Materials"      },
                  ].map(s => (
                    <div key={s.label} className={"ds-stat-card " + s.c}>
                      <div className="ds-stat-icon">{s.icon}</div>
                      <div className="ds-stat-val">{s.val}</div>
                      <div className="ds-stat-label">{s.label}</div>
                    </div>
                  ))}
                </div>

                <div className="ds-grid-2">
                  <div className="ds-card">
                    <div className="ds-card-header">
                      <div className="ds-card-title">📊 Attendance</div>
                      <button className="ds-btn ds-btn-ghost ds-btn-sm" onClick={() => navigate("/faculty/attendance")}>Edit →</button>
                    </div>
                    <table className="ds-table">
                      <thead><tr><th>Student</th><th>%</th><th>Status</th></tr></thead>
                      <tbody>
                        {attendance.slice(0, 8).map(a => (
                          <tr key={a.student}>
                            <td><div style={{ fontWeight: 500 }}>{a.student_name}</div><div style={{ fontSize: 11, color: "var(--slate)" }}>{a.roll_number}</div></td>
                            <td><span style={{ fontWeight: 700, color: a.percentage < 75 ? "#dc2626" : "var(--navy)" }}>{a.percentage}%</span></td>
                            <td><span className={"ds-badge " + (a.percentage < 75 ? "ds-badge-danger" : "ds-badge-success")}>{a.percentage < 75 ? "Low" : "OK"}</span></td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>

                  <div className="ds-card">
                    <div className="ds-card-header">
                      <div className="ds-card-title">📁 Materials</div>
                      <button className="ds-btn ds-btn-ghost ds-btn-sm" onClick={() => navigate("/faculty/materials")}>Upload →</button>
                    </div>
                    <div>
                      {materials.length === 0 && <div style={{ padding: "20px 24px", color: "var(--slate)", fontSize: 13 }}>No materials yet.</div>}
                      {materials.map(m => (
                        <div key={m.id} style={{ display: "flex", justifyContent: "space-between", alignItems: "center", padding: "12px 24px", borderBottom: "1px solid var(--border)" }}>
                          <div>
                            <div style={{ fontWeight: 500, fontSize: 13 }}>{m.title}</div>
                            <div style={{ fontSize: 11, color: "var(--slate)" }}>{m.material_type}</div>
                          </div>
                          <a href={m.file?.startsWith("http") ? m.file : (BASE_URL.replace("/api/","") + m.file)} target="_blank" rel="noreferrer" download
                            className="ds-btn ds-btn-gold ds-btn-sm">⬇ Download</a>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
              </>
            )}
          </>
        )
      )}
    </DashboardLayout>
  );
}
