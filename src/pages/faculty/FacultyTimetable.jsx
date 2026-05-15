import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import api from "../../api/axios";
import DashboardLayout from "../../components/dashboardlayout";
import "../../design_system.css";

const DAYS = ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"];

export default function FacultyTimetable() {
  const [timetable, setTimetable] = useState([]);
  const [loading, setLoading]     = useState(true);
  const [error, setError]         = useState("");
  const navigate = useNavigate();

  useEffect(() => {
    api.get("faculty/timetable/")
      .then(r => setTimetable(r.data || []))
      .catch(() => setError("Could not load timetable."))
      .finally(() => setLoading(false));
  }, []);

  const navItems = [
    { label: "Overview",   onClick: () => navigate("/faculty/dashboard") },
    { label: "Attendance", onClick: () => navigate("/faculty/attendance") },
    { label: "Marks",      onClick: () => navigate("/faculty/marks")      },
    { label: "Internals",  onClick: () => navigate("/faculty/internals")  },
    { label: "Materials",  onClick: () => navigate("/faculty/materials")  },
    { label: "Timetable",  active: true, onClick: () => {}                },
  ];

  // Group by day
  const byDay = DAYS.reduce((acc, d) => {
    acc[d] = timetable.filter(t => t.day === d).sort((a, b) =>
      (a.start_time || "").localeCompare(b.start_time || "")
    );
    return acc;
  }, {});

  const hasAny = timetable.length > 0;

  return (
    <DashboardLayout title="My Timetable" navItems={navItems}>
      {loading && (
        <div style={{ display: "grid", gap: 14 }}>
          {[1,2,3].map(i => (
            <div key={i} className="ds-skeleton" style={{ height: 80, borderRadius: 14 }} />
          ))}
        </div>
      )}

      {!loading && error && (
        <div className="ds-alert ds-alert-error">{error}</div>
      )}

      {!loading && !error && !hasAny && (
        <div className="ds-card ds-card-body" style={{ textAlign: "center", padding: "48px 24px" }}>
          <div style={{ fontSize: 40, marginBottom: 16 }}>🗓️</div>
          <div style={{ fontFamily: "var(--font-display)", fontSize: 18, fontWeight: 600, color: "var(--navy)", marginBottom: 8 }}>
            No Timetable Assigned
          </div>
          <div style={{ fontSize: 13, color: "var(--slate)" }}>
            Your timetable will appear here once the HOD assigns your schedule.
          </div>
        </div>
      )}

      {!loading && hasAny && (
        <div style={{ display: "flex", flexDirection: "column", gap: 16 }} className="ds-stagger">
          {DAYS.map(day => {
            const slots = byDay[day];
            if (!slots.length) return null;
            return (
              <div key={day} className="ds-card">
                <div className="ds-card-header">
                  <div className="ds-card-title">📅 {day}</div>
                  <span className="ds-badge ds-badge-navy">{slots.length} {slots.length === 1 ? "period" : "periods"}</span>
                </div>
                <div className="ds-table-wrap">
                  <table className="ds-table">
                    <thead>
                      <tr>
                        <th>Time</th>
                        <th>Course</th>
                        <th>Class</th>
                        <th>Room</th>
                      </tr>
                    </thead>
                    <tbody>
                      {slots.map((slot, i) => (
                        <tr key={i}>
                          <td>
                            <span style={{ fontFamily: "var(--font-mono)", fontSize: 12, color: "var(--gold)", fontWeight: 600 }}>
                              {slot.start_time} – {slot.end_time}
                            </span>
                          </td>
                          <td>
                            <div style={{ fontWeight: 700, color: "var(--navy)" }}>{slot.course_code}</div>
                            <div style={{ fontSize: 12, color: "var(--slate)" }}>{slot.course_name}</div>
                          </td>
                          <td>{slot.class_name || "—"}</td>
                          <td>{slot.room || <span style={{ color: "var(--slate-light)" }}>—</span>}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </DashboardLayout>
  );
}
