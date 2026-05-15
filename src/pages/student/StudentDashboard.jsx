import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import api from "../../api/axios";
import DashboardLayout from "../../components/dashboardlayout";
import "../../design_system.css";

export default function StudentDashboard() {
  const [active, setActive]     = useState("overview");
  const [data, setData]         = useState(null);
  const [attHistory, setAttHist]= useState({ sessions: [], summary: [] });
  const [unread, setUnread]     = useState(0);
  const [error, setError]       = useState("");
  const navigate = useNavigate();

  useEffect(() => {
    api.get("student/dashboard/")
      .then(r => setData(r.data))
      .catch(() => setError("Failed to load dashboard."));
    api.get("student/attendance-history/")
      .then(r => setAttHist({ sessions: r.data.sessions || [], summary: r.data.summary || [] }))
      .catch(() => {});
    api.get("inbox/?box=inbox")
      .then(r => setUnread((r.data || []).filter(m => !m.is_read).length))
      .catch(() => {});
  }, []);

  const navItems = [
    { label: "Overview",   active: active === "overview",   onClick: () => setActive("overview")   },
    { label: "Courses",    active: active === "courses",    onClick: () => setActive("courses")    },
    { label: "Attendance", active: active === "attendance", onClick: () => setActive("attendance") },
    { label: "Results",    active: false,                   onClick: () => navigate("/student/results") },
    { label: "Marks",      active: active === "marks",      onClick: () => setActive("marks")      },
    { label: "Timetable",  active: false,                   onClick: () => navigate("/student/timetable") },
    { label: "Materials",  active: false,                   onClick: () => navigate("/student/materials") },
    { label: "Notices",    active: active === "notices",    onClick: () => setActive("notices")    },
    { label: "Projects",   active: false,                   onClick: () => navigate("/student/projects") },
    { label: "Inbox",      active: false,                   onClick: () => navigate("/student/inbox"), badge: unread || undefined },
    { label: "Profile",    active: false,                   onClick: () => navigate("/student/profile") },
  ];

  // Enrich attendance with live session calculations
  const attendance = (data?.attendance || []).map(a => {
    const s = attHistory.summary.find(x => x.course__code === a.course_code);
    const total   = s?.total_classes  ?? a.total_classes  ?? 0;
    const present = s?.present_count  ?? a.present_count  ?? 0;
    const pct     = total > 0 ? Math.round((present / total) * 1000) / 10 : a.percentage ?? 0;
    const needed  = pct < 75 && total > 0 ? Math.max(0, Math.ceil((0.75 * total - present) / 0.25)) : 0;
    const canMiss = pct >= 75 && total > 0 ? Math.max(0, Math.floor((present - 0.75 * total) / 0.75)) : 0;
    return { ...a, total_classes: total, present_count: present, percentage: pct, needed, canMiss };
  });

  const lowAtt = attendance.filter(a => a.percentage < 75);
  const st     = data?.student;

  return (
    <DashboardLayout title="Student Dashboard" navItems={navItems}>
      {error && <div className="ds-alert ds-alert-error">⚠ {error}</div>}

      {!data && !error ? (
        <div style={{ display: "grid", gap: 16, gridTemplateColumns: "repeat(4,1fr)" }}>
          {[1,2,3,4].map(i => <div key={i} className="ds-skeleton" style={{ height: 100, borderRadius: 18 }} />)}
        </div>
      ) : data && (
        <>
          {active === "overview" && <Overview data={data} st={st} attendance={attendance} lowAtt={lowAtt} />}
          {active === "courses"  && <CoursesTab courses={data.courses || []} />}
          {active === "attendance" && <AttendanceTab attendance={attendance} sessions={attHistory.sessions} />}
          {active === "marks"    && <MarksTab marks={data.marks || []} />}
          {active === "notices"  && <NoticesTab notices={data.notices || []} />}
        </>
      )}
    </DashboardLayout>
  );
}

/* ── Overview ── */
function Overview({ data, st, attendance, lowAtt }) {
  return (
    <>
      {/* Welcome banner */}
      <div style={{ background: "linear-gradient(135deg,#0a1628 0%,#1a3560 100%)", borderRadius: 20, padding: "28px 32px", marginBottom: 24, position: "relative", overflow: "hidden" }}>
        <div style={{ position: "absolute", top: -40, right: -40, width: 200, height: 200, background: "radial-gradient(circle,rgba(201,168,76,.15) 0%,transparent 70%)" }} />
        <div style={{ position: "relative", zIndex: 1 }}>
          <div style={{ fontSize: 12, color: "rgba(255,255,255,.5)", textTransform: "uppercase", letterSpacing: ".1em", marginBottom: 4 }}>Welcome back</div>
          <div style={{ fontFamily: "'Playfair Display',serif", fontSize: 26, fontWeight: 700, color: "#fff", marginBottom: 14 }}>{st?.name}</div>
          <div style={{ display: "flex", gap: 10, flexWrap: "wrap" }}>
            {[["🎓", st?.roll_number], ["🏛️", st?.department], ["📅", `Year ${st?.year} · Sem ${st?.semester}`], ["📚", data?.class || "Not enrolled"]].map(([icon, val]) => (
              <div key={val} style={{ display: "flex", alignItems: "center", gap: 6, background: "rgba(255,255,255,.08)", padding: "6px 14px", borderRadius: 20, fontSize: 13, color: "rgba(255,255,255,.85)" }}>
                {icon} {val}
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Stats */}
      <div className="ds-stat-grid ds-stagger">
        {[
          { c: "navy",  icon: "📚", val: data.courses?.length || 0, label: "Courses"         },
          { c: "gold",  icon: "✅", val: attendance.length,          label: "Subjects Tracked" },
          { c: "green", icon: "📊", val: data.marks?.length || 0,    label: "Marks Recorded"  },
          { c: "red",   icon: "⚠️", val: lowAtt.length,              label: "Low Attendance"  },
        ].map(s => (
          <div key={s.label} className={"ds-stat-card " + s.c}>
            <div className="ds-stat-icon">{s.icon}</div>
            <div className="ds-stat-val">{s.val}</div>
            <div className="ds-stat-label">{s.label}</div>
          </div>
        ))}
      </div>

      {lowAtt.length > 0 && (
        <div className="ds-alert ds-alert-warn" style={{ marginBottom: 20 }}>
          ⚠ Low attendance in: <strong>{lowAtt.map(a => a.course_code).join(", ")}</strong>. Attend more classes!
        </div>
      )}

      {/* Recent Notices */}
      <div className="ds-section" style={{ marginTop: 8 }}>
        <div className="ds-section-title" style={{ marginBottom: 14 }}>Recent Notices</div>
        {(data.notices || []).length === 0 && <div className="ds-alert ds-alert-info">No notices yet.</div>}
        <div className="ds-stagger">
          {(data.notices || []).map(n => (
            <div className="ds-notice" key={n.id}>
              <div className="ds-notice-title">📢 {n.title}</div>
              <div className="ds-notice-desc">{n.description}</div>
              <div className="ds-notice-date">{new Date(n.created_at).toLocaleDateString("en-IN", { weekday: "long", year: "numeric", month: "long", day: "numeric" })}</div>
            </div>
          ))}
        </div>
      </div>
    </>
  );
}

/* ── Courses ── */
function CoursesTab({ courses }) {
  return (
    <div>
      <div className="ds-section-title" style={{ marginBottom: 16 }}>My Courses ({courses.length})</div>
      {courses.length === 0 && <div className="ds-alert ds-alert-info">No courses enrolled yet.</div>}
      <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill,minmax(280px,1fr))", gap: 16 }} className="ds-stagger">
        {courses.map(c => (
          <div key={c.id} className="ds-card" style={{ padding: 20 }}>
            <div style={{ display: "flex", alignItems: "center", gap: 12, marginBottom: 12 }}>
              <div style={{ width: 42, height: 42, background: "linear-gradient(135deg,#0a1628,#1a3560)", borderRadius: 10, display: "flex", alignItems: "center", justifyContent: "center", color: "#c9a84c", fontWeight: 700, fontSize: 13, flexShrink: 0 }}>{c.code?.slice(-2)}</div>
              <div>
                <div style={{ fontWeight: 700, fontSize: 14, color: "var(--navy)" }}>{c.code}</div>
                <div style={{ fontSize: 12, color: "var(--slate)" }}>{c.name}</div>
              </div>
            </div>
            <div style={{ display: "flex", gap: 6, flexWrap: "wrap" }}>
              {c.course_type && <span className="ds-badge ds-badge-navy">{c.course_type}</span>}
              {c.credits && <span className="ds-badge ds-badge-gold">{c.credits} credits</span>}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

/* ── Attendance ── */
function AttendanceTab({ attendance, sessions }) {
  const [view, setView] = useState("summary");
  return (
    <div>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 16, flexWrap: "wrap", gap: 8 }}>
        <div className="ds-section-title">Attendance</div>
        <div style={{ display: "flex", gap: 8 }}>
          <button className={"ds-btn ds-btn-sm " + (view === "summary" ? "ds-btn-primary" : "ds-btn-ghost")} onClick={() => setView("summary")}>📊 Summary</button>
          <button className={"ds-btn ds-btn-sm " + (view === "sessions" ? "ds-btn-primary" : "ds-btn-ghost")} onClick={() => setView("sessions")}>📋 Session Log</button>
        </div>
      </div>

      {view === "summary" && (
        <div className="ds-table-wrap">
          <table className="ds-table">
            <thead><tr><th>Course</th><th>Subject</th><th>Attended</th><th>Attendance</th><th>Status</th></tr></thead>
            <tbody>
              {attendance.length === 0 && <tr><td colSpan={5} style={{ padding: 24, textAlign: "center", color: "var(--slate)" }}>No attendance data yet.</td></tr>}
              {attendance.map((a, i) => (
                <tr key={i}>
                  <td><span style={{ fontFamily: "monospace", fontWeight: 700 }}>{a.course_code}</span></td>
                  <td style={{ fontWeight: 500 }}>{a.course_name}</td>
                  <td style={{ textAlign: "center" }}>
                    {a.total_classes > 0 ? <><strong>{a.present_count}</strong><span style={{ color: "var(--slate-light)" }}> / {a.total_classes}</span></> : "—"}
                  </td>
                  <td style={{ minWidth: 220 }}>
                    <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
                      <div style={{ flex: 1, height: 8, background: "var(--mist)", borderRadius: 4, overflow: "hidden" }}>
                        <div style={{ height: "100%", width: `${Math.min(a.percentage, 100)}%`, background: a.percentage < 75 ? "#dc2626" : a.percentage < 85 ? "#d97706" : "#059669", borderRadius: 4, transition: "width .8s" }} />
                      </div>
                      <span style={{ fontWeight: 700, fontSize: 14, minWidth: 46, color: a.percentage < 75 ? "#dc2626" : "var(--navy)" }}>{a.percentage}%</span>
                    </div>
                    {a.needed > 0 && <div style={{ marginTop: 4, fontSize: 11, color: "#991b1b", fontWeight: 600 }}>⚠ Attend <strong>{a.needed}</strong> more to reach 75%</div>}
                    {a.canMiss > 0 && <div style={{ marginTop: 4, fontSize: 11, color: "#166534", fontWeight: 600 }}>✓ Can miss <strong>{a.canMiss}</strong> more class{a.canMiss > 1 ? "es" : ""}</div>}
                  </td>
                  <td>
                    <span className={"ds-badge " + (a.percentage < 75 ? "ds-badge-danger" : a.percentage < 85 ? "ds-badge-warn" : "ds-badge-success")}>
                      {a.percentage < 75 ? "⚠ Low" : a.percentage < 85 ? "Fair" : "✓ Good"}
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {view === "sessions" && (
        <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
          {sessions.length === 0 && <div className="ds-alert ds-alert-info">No sessions recorded yet.</div>}
          {sessions.map((s, i) => (
            <div key={i} style={{ background: "white", border: "1px solid var(--border)", borderLeft: `4px solid ${s.status === "P" ? "#059669" : s.status === "L" ? "#d97706" : "#dc2626"}`, borderRadius: 12, padding: "12px 18px", display: "flex", justifyContent: "space-between", alignItems: "center", flexWrap: "wrap", gap: 8 }}>
              <div>
                <div style={{ fontWeight: 600, fontSize: 13, color: "var(--navy)" }}>{s.course_code} · {s.course_name}</div>
                <div style={{ fontSize: 11, color: "var(--slate)", marginTop: 2 }}>📅 {s.date} · ⏰ {s.start_time}{s.topic ? ` · 📖 ${s.topic}` : ""}</div>
              </div>
              <span style={{ padding: "4px 14px", borderRadius: 20, fontSize: 12, fontWeight: 700, background: s.status === "P" ? "#dcfce7" : s.status === "L" ? "#fef9c3" : "#fee2e2", color: s.status === "P" ? "#166534" : s.status === "L" ? "#854d0e" : "#991b1b" }}>
                {s.status === "P" ? "✓ Present" : s.status === "L" ? "◎ Leave" : "✗ Absent"}
              </span>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

/* ── Marks ── */
function MarksTab({ marks }) {
  return (
    <div>
      <div className="ds-section-title" style={{ marginBottom: 16 }}>My Marks</div>
      <div className="ds-table-wrap">
        <table className="ds-table">
          <thead><tr><th>Course</th><th>Subject</th><th>Marks</th><th>Grade</th></tr></thead>
          <tbody>
            {marks.length === 0 && <tr><td colSpan={4} style={{ padding: 24, textAlign: "center", color: "var(--slate)" }}>No marks recorded yet.</td></tr>}
            {marks.map(m => {
              const grade = m.marks >= 90 ? "O" : m.marks >= 80 ? "A+" : m.marks >= 70 ? "A" : m.marks >= 60 ? "B+" : m.marks >= 50 ? "B" : m.marks >= 40 ? "C" : "F";
              const col   = m.marks >= 60 ? "ds-badge-success" : m.marks >= 40 ? "ds-badge-warn" : "ds-badge-danger";
              return (
                <tr key={m.id}>
                  <td><span style={{ fontFamily: "monospace", fontWeight: 700 }}>{m.course_code}</span></td>
                  <td style={{ fontWeight: 500 }}>{m.course_name}</td>
                  <td><span style={{ fontFamily: "'Playfair Display',serif", fontSize: 22, fontWeight: 700, color: "var(--navy)" }}>{m.marks}</span><span style={{ fontSize: 11, color: "var(--slate)" }}>/100</span></td>
                  <td><span className={"ds-badge " + col}>{grade}</span></td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </div>
  );
}

/* ── Notices ── */
function NoticesTab({ notices }) {
  return (
    <div>
      <div className="ds-section-title" style={{ marginBottom: 16 }}>All Notices</div>
      {notices.length === 0 && <div className="ds-alert ds-alert-info">No notices yet.</div>}
      <div className="ds-stagger">
        {notices.map(n => (
          <div className="ds-notice" key={n.id}>
            <div className="ds-notice-title">📢 {n.title}</div>
            <div className="ds-notice-desc">{n.description}</div>
            <div className="ds-notice-date">{new Date(n.created_at).toLocaleDateString()}</div>
          </div>
        ))}
      </div>
    </div>
  );
}