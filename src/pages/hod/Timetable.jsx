import { useState, useEffect } from "react";
import api from "../../api/axios";
import DashboardLayout from "../../components/dashboardlayout";

const DAYS = ["MON","TUE","WED","THU","FRI","SAT"];
const DAY_LABELS = { MON:"Monday", TUE:"Tuesday", WED:"Wednesday", THU:"Thursday", FRI:"Friday", SAT:"Saturday" };

function HODTimetable() {
  const [timetable, setTimetable] = useState([]);
  const [classes, setClasses] = useState([]);
  const [courses, setCourses] = useState([]);
  const [faculty, setFaculty] = useState([]);
  const [selectedClass, setSelectedClass] = useState("");
  const [form, setForm] = useState({ academic_class: "", course: "", faculty: "", day: "MON", period: 1, start_time: "09:00", end_time: "10:00" });
  const [msg, setMsg] = useState("");

  useEffect(() => {
    api.get("hod/classes/").then(r => setClasses(r.data));
    api.get("hod/faculty/").then(r => setFaculty(r.data));
  }, []);

  useEffect(() => {
    if (!selectedClass) return;
    api.get(`timetable/?class_id=${selectedClass}`).then(r => setTimetable(r.data.timetable || []));
    const cls = classes.find(c => String(c.id) === String(selectedClass));
    if (cls) setCourses(cls.courses || []);
    setForm(f => ({ ...f, academic_class: selectedClass }));
  }, [selectedClass]);

  const addEntry = async e => {
    e.preventDefault();
    try {
      await api.post("timetable/", form);
      setMsg("Entry added.");
      api.get(`timetable/?class_id=${selectedClass}`).then(r => setTimetable(r.data.timetable || []));
    } catch (err) {
      setMsg(err.response?.data?.non_field_errors?.[0] || "Failed. Check for conflicts.");
    }
  };

  const del = async id => {
    await api.delete(`timetable/${id}/`);
    setTimetable(prev => prev.filter(t => t.id !== id));
  };

  // Group timetable by day
  const byDay = DAYS.reduce((acc, d) => { acc[d] = timetable.filter(t => t.day === d).sort((a,b) => a.period - b.period); return acc; }, {});

  return (
    <DashboardLayout title="HOD Panel">
      <h2 style={{ fontSize: 20, fontWeight: 600, marginBottom: 20 }}>Timetable Management</h2>
      {msg && <div style={{ background: "#f0fdf4", border: "1px solid #86efac", color: "#166534", padding: "10px 14px", borderRadius: 8, fontSize: 13, marginBottom: 14 }}>{msg}</div>}

      <div style={{ marginBottom: 20 }}>
        <label style={{ fontSize: 12, fontWeight: 600, color: "#64748b", textTransform: "uppercase" }}>Select Class</label>
        <select value={selectedClass} onChange={e => setSelectedClass(e.target.value)}
          style={{ display: "block", marginTop: 6, padding: "10px 12px", borderRadius: 6, border: "1px solid #e2e8f0", fontSize: 13, minWidth: 220 }}>
          <option value="">-- choose --</option>
          {classes.map(c => <option key={c.id} value={c.id}>{c.name}</option>)}
        </select>
      </div>

      {selectedClass && (
        <>
          {/* Add form */}
          <div style={{ background: "white", border: "1px solid #e2e8f0", borderRadius: 12, padding: 20, marginBottom: 24 }}>
            <h3 style={{ fontSize: 14, fontWeight: 600, marginBottom: 14 }}>Add Timetable Entry</h3>
            <form onSubmit={addEntry} style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(160px, 1fr))", gap: 10 }}>
              <select value={form.course} onChange={e => setForm({ ...form, course: e.target.value })} required style={sel}>
                <option value="">Course</option>
                {courses.map(c => <option key={c.id} value={c.id}>{c.code}</option>)}
              </select>
              <select value={form.faculty} onChange={e => setForm({ ...form, faculty: e.target.value })} style={sel}>
                <option value="">Faculty (opt)</option>
                {faculty.map(f => <option key={f.id} value={f.id}>{f.username}</option>)}
              </select>
              <select value={form.day} onChange={e => setForm({ ...form, day: e.target.value })} style={sel}>
                {DAYS.map(d => <option key={d} value={d}>{DAY_LABELS[d]}</option>)}
              </select>
              <input type="number" min="1" max="8" value={form.period} onChange={e => setForm({ ...form, period: e.target.value })} placeholder="Period (1-8)" style={inp} required />
              <input type="time" value={form.start_time} onChange={e => setForm({ ...form, start_time: e.target.value })} style={inp} required />
              <input type="time" value={form.end_time} onChange={e => setForm({ ...form, end_time: e.target.value })} style={inp} required />
              <button type="submit" style={{ padding: "10px", background: "#002147", color: "white", border: "none", borderRadius: 6, fontWeight: 600, cursor: "pointer", gridColumn: "1 / -1" }}>Add Entry</button>
            </form>
          </div>

          {/* Timetable grid */}
          {DAYS.map(day => byDay[day].length > 0 && (
            <div key={day} style={{ marginBottom: 20 }}>
              <h3 style={{ fontSize: 13, fontWeight: 600, color: "#64748b", textTransform: "uppercase", marginBottom: 8 }}>{DAY_LABELS[day]}</h3>
              <div style={{ display: "flex", flexWrap: "wrap", gap: 10 }}>
                {byDay[day].map(t => (
                  <div key={t.id} style={{ background: "white", border: "1px solid #e2e8f0", borderRadius: 8, padding: "12px 16px", minWidth: 150, position: "relative" }}>
                    <div style={{ fontSize: 11, color: "#94a3b8", marginBottom: 2 }}>P{t.period} · {t.start_time}–{t.end_time}</div>
                    <div style={{ fontSize: 13, fontWeight: 600, color: "#002147" }}>{t.course_code}</div>
                    <div style={{ fontSize: 12, color: "#64748b" }}>{t.faculty_name || "—"}</div>
                    <button onClick={() => del(t.id)} style={{ position: "absolute", top: 6, right: 6, background: "none", border: "none", color: "#fca5a5", cursor: "pointer", fontSize: 14 }}>✕</button>
                  </div>
                ))}
              </div>
            </div>
          ))}
          {timetable.length === 0 && <p style={{ color: "#94a3b8", fontSize: 13 }}>No timetable entries yet for this class.</p>}
        </>
      )}
    </DashboardLayout>
  );
}

const sel = { padding: "10px 12px", borderRadius: 6, border: "1px solid #e2e8f0", fontSize: 13 };
const inp = { padding: "10px 12px", borderRadius: 6, border: "1px solid #e2e8f0", fontSize: 13 };

export default HODTimetable;
