import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import api from "../../api/axios";
import DashboardLayout from "../../components/dashboardlayout";
import "../../design_system.css";

const DAYS     = ["MON","TUE","WED","THU","FRI","SAT"];
const DAY_FULL = { MON:"Monday",TUE:"Tuesday",WED:"Wednesday",THU:"Thursday",FRI:"Friday",SAT:"Saturday" };
const TYPE_BG  = { Theory:"#dbeafe",Lab:"#dcfce7",Elective:"#fef9c3" };
const TYPE_COL = { Theory:"#1e40af",Lab:"#166534",Elective:"#854d0e" };

export default function StudentTimetable() {
  const [timetable, setTimetable] = useState([]);
  const [view, setView]           = useState("table");
  const [error, setError]         = useState("");
  const navigate = useNavigate();

  useEffect(() => {
    api.get("timetable/")
      .then(r => setTimetable(r.data.timetable || []))
      .catch(() => setError("Failed to load timetable."));
  }, []);

  const navItems = [
    { label: "← Dashboard", active: false, onClick: () => navigate("/student/dashboard") },
    { label: "Timetable",   active: true,  onClick: () => {} },
  ];

  const byDay    = DAYS.reduce((acc, d) => ({ ...acc, [d]: timetable.filter(t => t.day === d).sort((a,b) => a.period - b.period) }), {});
  const active   = DAYS.filter(d => byDay[d].length > 0);
  const maxPeriod= timetable.length ? Math.max(...timetable.map(t => t.period)) : 0;

  return (
    <DashboardLayout title="My Timetable" navItems={navItems}>
      {error && <div className="ds-alert ds-alert-error">{error}</div>}

      {timetable.length === 0 && !error && (
        <div style={{ textAlign: "center", padding: "60px 20px" }}>
          <div style={{ fontSize: 56, marginBottom: 12 }}>🗓️</div>
          <div style={{ fontFamily: "'Playfair Display',serif", fontSize: 22, fontWeight: 700, color: "var(--navy)", marginBottom: 6 }}>No Timetable Yet</div>
          <div style={{ fontSize: 13, color: "var(--slate)" }}>Your timetable will appear here once assigned by HOD.</div>
        </div>
      )}

      {timetable.length > 0 && (
        <>
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 20, flexWrap: "wrap", gap: 10 }}>
            <div>
              <div className="ds-section-title">Weekly Schedule</div>
              <div style={{ fontSize: 13, color: "var(--slate)" }}>{timetable.length} classes · {active.length} active days</div>
            </div>
            <div style={{ display: "flex", gap: 8 }}>
              <button className={"ds-btn ds-btn-sm " + (view === "table" ? "ds-btn-primary" : "ds-btn-ghost")} onClick={() => setView("table")}>📋 Table</button>
              <button className={"ds-btn ds-btn-sm " + (view === "grid" ? "ds-btn-primary" : "ds-btn-ghost")} onClick={() => setView("grid")}>🗂️ Grid</button>
            </div>
          </div>

          {/* TABLE VIEW */}
          {view === "table" && active.map(day => (
            <div key={day} style={{ marginBottom: 28 }}>
              <div style={{ display: "flex", alignItems: "center", gap: 10, marginBottom: 10 }}>
                <div style={{ width: 6, height: 30, background: "linear-gradient(135deg,#c9a84c,#e8c97a)", borderRadius: 3 }} />
                <div style={{ fontFamily: "'Playfair Display',serif", fontSize: 16, fontWeight: 700, color: "var(--navy)" }}>{DAY_FULL[day]}</div>
              </div>
              <div className="ds-table-wrap">
                <table className="ds-table">
                  <thead><tr><th>Period</th><th>Time</th><th>Code</th><th>Subject</th><th>Type</th><th>Faculty</th></tr></thead>
                  <tbody>
                    {byDay[day].map((t, i) => (
                      <tr key={i}>
                        <td style={{ textAlign: "center" }}>
                          <span style={{ display: "inline-flex", alignItems: "center", justifyContent: "center", width: 28, height: 28, background: "var(--navy)", color: "white", borderRadius: "50%", fontWeight: 700, fontSize: 12 }}>P{t.period}</span>
                        </td>
                        <td style={{ fontSize: 12, color: "var(--slate)", whiteSpace: "nowrap" }}><strong>{t.start_time}</strong> – {t.end_time}</td>
                        <td><span style={{ fontFamily: "monospace", fontWeight: 700, color: "var(--gold)" }}>{t.course_code}</span></td>
                        <td style={{ fontWeight: 500 }}>{t.course_name}</td>
                        <td>
                          <span style={{ padding: "3px 10px", borderRadius: 12, fontSize: 11, fontWeight: 700, background: TYPE_BG[t.course_type] || "#f1f5f9", color: TYPE_COL[t.course_type] || "#334155" }}>
                            {t.course_type || "—"}
                          </span>
                        </td>
                        <td style={{ fontSize: 13, color: "var(--slate)" }}>👨‍🏫 {t.faculty_name || "—"}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          ))}

          {/* GRID VIEW */}
          {view === "grid" && (
            <div style={{ overflowX: "auto" }}>
              <table style={{ width: "100%", borderCollapse: "separate", borderSpacing: 4, minWidth: 700 }}>
                <thead>
                  <tr>
                    <th style={{ padding: "10px 14px", background: "var(--navy)", color: "white", borderRadius: 8, fontSize: 11, fontWeight: 700, minWidth: 70 }}>Period</th>
                    {active.map(d => <th key={d} style={{ padding: "10px 14px", background: "var(--navy)", color: "white", borderRadius: 8, fontSize: 11, fontWeight: 700, textAlign: "center" }}>{DAY_FULL[d]}</th>)}
                  </tr>
                </thead>
                <tbody>
                  {Array.from({ length: maxPeriod }, (_, i) => i + 1).map(p => (
                    <tr key={p}>
                      <td style={{ padding: "8px 14px", background: "var(--mist)", borderRadius: 8, fontWeight: 700, textAlign: "center", color: "var(--navy)" }}>P{p}</td>
                      {active.map(day => {
                        const slot = byDay[day].find(t => t.period === p);
                        return (
                          <td key={day} style={{ padding: 4, verticalAlign: "top" }}>
                            {slot ? (
                              <div style={{ background: TYPE_BG[slot.course_type] || "white", border: `1.5px solid ${TYPE_COL[slot.course_type] || "var(--border)"}`, borderRadius: 10, padding: "10px 12px" }}>
                                <div style={{ fontFamily: "monospace", fontWeight: 700, fontSize: 12, color: TYPE_COL[slot.course_type] || "var(--navy)" }}>{slot.course_code}</div>
                                <div style={{ fontSize: 11, color: "var(--slate)", marginTop: 2 }}>{slot.course_name}</div>
                                <div style={{ fontSize: 10, color: "var(--slate-light)", marginTop: 4 }}>{slot.start_time} – {slot.end_time}</div>
                                {slot.faculty_name && <div style={{ fontSize: 10, color: "var(--slate-light)" }}>👨‍🏫 {slot.faculty_name}</div>}
                              </div>
                            ) : <div style={{ background: "#f8f9fa", borderRadius: 10, height: 78 }} />}
                          </td>
                        );
                      })}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}

          {/* Legend */}
          <div style={{ marginTop: 16, display: "flex", gap: 10, flexWrap: "wrap", alignItems: "center" }}>
            <span style={{ fontSize: 11, color: "var(--slate)", fontWeight: 700 }}>LEGEND:</span>
            {Object.entries(TYPE_BG).map(([t, bg]) => (
              <div key={t} style={{ display: "flex", alignItems: "center", gap: 5, fontSize: 11 }}>
                <div style={{ width: 14, height: 14, borderRadius: 3, background: bg, border: `1px solid ${TYPE_COL[t]}` }} />
                <span style={{ color: TYPE_COL[t], fontWeight: 600 }}>{t}</span>
              </div>
            ))}
          </div>
        </>
      )}
    </DashboardLayout>
  );
}