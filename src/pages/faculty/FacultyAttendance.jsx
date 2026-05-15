import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import api from "../../api/axios";
import DashboardLayout from "../../components/dashboardlayout";
import "../../design_system.css";

const STATUS_COLORS = { P: "#dcfce7", A: "#fee2e2", L: "#fef9c3" };
const STATUS_TEXT   = { P: "#166534", A: "#991b1b", L: "#854d0e" };
const STATUS_LABELS = { P: "Present", A: "Absent", L: "Leave" };

export default function FacultyAttendance() {
  const [step, setStep]           = useState(1); // 1=select course, 2=select date/time, 3=mark attendance, 4=done
  const [courses, setCourses]     = useState([]);
  const [selectedCourse, setCourse] = useState(null);
  const [students, setStudents]   = useState([]);
  const [records, setRecords]     = useState({});  // studentId → P/A/L
  const [sessions, setSessions]   = useState([]);
  const [sessionForm, setForm]    = useState({
    date: new Date().toISOString().split("T")[0],
    start_time: "09:00",
    end_time: "09:50",
    topic: "",
  });
  const [msg, setMsg]     = useState({ text: "", type: "" });
  const [loading, setLoading] = useState(false);
  const [view, setView]   = useState("mark"); // mark | history
  const navigate = useNavigate();

  useEffect(() => {
    api.get("faculty/sessions/").then(r => setCourses(r.data)).catch(() => {});
  }, []);

  const selectCourse = async course => {
    setCourse(course);
    // Load students enrolled in this class
    const res = await api.get(`faculty/attendance/?course=${course.id}`);
    const studentList = res.data.records || [];
    setStudents(studentList);
    // Default everyone to Present
    const defaultRecords = {};
    studentList.forEach(s => { defaultRecords[s.student] = "P"; });
    setRecords(defaultRecords);
    // Load past sessions
    const sessRes = await api.get(`faculty/sessions/?course=${course.id}`);
    setSessions(sessRes.data);
    setStep(2);
  };

  const toggleStatus = (studentId) => {
    const cycle = { P: "A", A: "L", L: "P" };
    setRecords(prev => ({ ...prev, [studentId]: cycle[prev[studentId]] || "P" }));
  };

  const markAll = (status) => {
    const all = {};
    students.forEach(s => { all[s.student] = status; });
    setRecords(all);
  };

  const submitAttendance = async (shouldPost) => {
    setLoading(true);
    setMsg({ text: "", type: "" });
    try {
      const payload = {
        course:         selectedCourse.id,
        academic_class: selectedCourse.academic_class,
        date:           sessionForm.date,
        start_time:     sessionForm.start_time,
        end_time:       sessionForm.end_time,
        topic:          sessionForm.topic,
        post:           shouldPost,
        records:        students.map(s => ({ student: s.student, status: records[s.student] || "P" })),
      };
      const res = await api.post("faculty/sessions/", payload);
      if (shouldPost) {
        setMsg({ text: `✓ Attendance posted for ${students.length} students. Absent students notified.`, type: "success" });
        setStep(4);
        // Refresh sessions
        const sessRes = await api.get(`faculty/sessions/?course=${selectedCourse.id}`);
        setSessions(sessRes.data);
      } else {
        setMsg({ text: "Draft saved. You can post later.", type: "success" });
      }
    } catch (err) {
      setMsg({ text: err.response?.data?.error || "Failed to save attendance.", type: "error" });
    } finally {
      setLoading(false); }
  };

  const presentCount = Object.values(records).filter(s => s === "P").length;
  const absentCount  = Object.values(records).filter(s => s === "A").length;
  const leaveCount   = Object.values(records).filter(s => s === "L").length;

  const navItems = [
    { label: "Overview",   active: false, onClick: () => navigate("/faculty/dashboard") },
    { label: "Attendance", active: true,  onClick: () => {} },
    { label: "Marks",      active: false, onClick: () => navigate("/faculty/marks") },
    { label: "Materials",  active: false, onClick: () => navigate("/faculty/materials") },
  ];

  return (
    <DashboardLayout title="Attendance" navItems={navItems}>

      {/* Tab switcher */}
      <div style={{ display: "flex", gap: 8, marginBottom: 24 }}>
        {["mark", "history"].map(v => (
          <button key={v} onClick={() => setView(v)}
            className={"ds-btn " + (view === v ? "ds-btn-primary" : "ds-btn-ghost")}>
            {v === "mark" ? "✅ Mark Attendance" : "📋 Session History"}
          </button>
        ))}
      </div>

      {/* ── MARK ATTENDANCE ── */}
      {view === "mark" && (
        <>
          {msg.text && (
            <div className={"ds-alert ds-alert-" + msg.type} style={{ marginBottom: 20 }}>{msg.text}</div>
          )}

          {/* Step indicator */}
          <div style={{ display: "flex", gap: 8, marginBottom: 28, flexWrap: "wrap" }}>
            {["Select Course", "Date & Time", "Mark Students", "Posted"].map((s, i) => (
              <div key={s} style={{ display: "flex", alignItems: "center", gap: 8 }}>
                <div style={{
                  width: 28, height: 28, borderRadius: "50%", display: "flex", alignItems: "center", justifyContent: "center",
                  fontSize: 12, fontWeight: 700,
                  background: step > i + 1 ? "var(--success)" : step === i + 1 ? "var(--navy)" : "var(--mist)",
                  color: step >= i + 1 ? "white" : "var(--slate)",
                }}>
                  {step > i + 1 ? "✓" : i + 1}
                </div>
                <span style={{ fontSize: 13, color: step === i + 1 ? "var(--navy)" : "var(--slate)", fontWeight: step === i + 1 ? 600 : 400 }}>{s}</span>
                {i < 3 && <span style={{ color: "var(--slate-light)" }}>›</span>}
              </div>
            ))}
          </div>

          {/* Step 1: Course selection */}
          {step === 1 && (
            <div>
              <div className="ds-section-title" style={{ marginBottom: 16 }}>Select Course & Class</div>
              <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill,minmax(220px,1fr))", gap: 14 }}>
                {courses.map(c => (
                  <div key={c.id} onClick={() => selectCourse(c)}
                    style={{ background: "white", border: "1.5px solid var(--border)", borderRadius: 14, padding: 20,
                      cursor: "pointer", transition: "all .2s" }}
                    onMouseEnter={e => e.currentTarget.style.borderColor = "var(--navy)"}
                    onMouseLeave={e => e.currentTarget.style.borderColor = "var(--border)"}>
                    <div style={{ fontFamily: "monospace", fontWeight: 700, fontSize: 14, color: "var(--gold)", marginBottom: 4 }}>{c.code}</div>
                    <div style={{ fontWeight: 600, color: "var(--navy)", marginBottom: 4 }}>{c.name}</div>
                    <div style={{ fontSize: 12, color: "var(--slate)" }}>🏛️ {c.class_name} · Sem {c.semester}</div>
                  </div>
                ))}
                {courses.length === 0 && <div className="ds-alert ds-alert-info">No courses assigned yet.</div>}
              </div>
            </div>
          )}

          {/* Step 2: Date & Time */}
          {step === 2 && (
            <div style={{ maxWidth: 560 }}>
              <div style={{ display: "flex", alignItems: "center", gap: 12, marginBottom: 24 }}>
                <button className="ds-btn ds-btn-ghost ds-btn-sm" onClick={() => setStep(1)}>← Back</button>
                <div>
                  <div className="ds-section-title">{selectedCourse?.code} – {selectedCourse?.name}</div>
                  <div style={{ fontSize: 13, color: "var(--slate)" }}>🏛️ {selectedCourse?.class_name}</div>
                </div>
              </div>

              <div className="ds-card ds-card-body">
                <div className="ds-card-title" style={{ marginBottom: 18 }}>Session Details</div>
                <div className="ds-form">
                  <div className="ds-form-row">
                    <div>
                      <label className="ds-label">Date</label>
                      <input className="ds-input" type="date" value={sessionForm.date}
                        onChange={e => setForm({ ...sessionForm, date: e.target.value })} />
                    </div>
                    <div>
                      <label className="ds-label">Duration</label>
                      <div style={{ padding: "11px 14px", background: "var(--mist)", borderRadius: 8, fontSize: 13, color: "var(--slate)" }}>
                        50 minutes (fixed)
                      </div>
                    </div>
                  </div>
                  <div className="ds-form-row">
                    <div>
                      <label className="ds-label">Start Time</label>
                      <input className="ds-input" type="time" value={sessionForm.start_time}
                        onChange={e => {
                          const [h, m] = e.target.value.split(":").map(Number);
                          const end = `${String(h + Math.floor((m + 50) / 60)).padStart(2,"0")}:${String((m + 50) % 60).padStart(2,"0")}`;
                          setForm({ ...sessionForm, start_time: e.target.value, end_time: end });
                        }} />
                    </div>
                    <div>
                      <label className="ds-label">End Time (auto)</label>
                      <input className="ds-input" type="time" value={sessionForm.end_time} readOnly
                        style={{ background: "var(--mist)", cursor: "not-allowed" }} />
                    </div>
                  </div>
                  <div>
                    <label className="ds-label">Topic / Unit (optional)</label>
                    <input className="ds-input" placeholder="e.g. Unit 2 – Linked Lists"
                      value={sessionForm.topic} onChange={e => setForm({ ...sessionForm, topic: e.target.value })} />
                  </div>
                  <button className="ds-btn ds-btn-primary" onClick={() => setStep(3)}>
                    Continue → Mark Students
                  </button>
                </div>
              </div>
            </div>
          )}

          {/* Step 3: Mark attendance */}
          {step === 3 && (
            <div>
              <div style={{ display: "flex", alignItems: "center", gap: 12, marginBottom: 20, flexWrap: "wrap" }}>
                <button className="ds-btn ds-btn-ghost ds-btn-sm" onClick={() => setStep(2)}>← Back</button>
                <div style={{ flex: 1 }}>
                  <div style={{ fontWeight: 600, color: "var(--navy)" }}>{selectedCourse?.code} – {selectedCourse?.class_name}</div>
                  <div style={{ fontSize: 12, color: "var(--slate)" }}>{sessionForm.date} · {sessionForm.start_time}–{sessionForm.end_time} {sessionForm.topic && `· ${sessionForm.topic}`}</div>
                </div>
              </div>

              {/* Stats */}
              <div style={{ display: "flex", gap: 12, marginBottom: 20, flexWrap: "wrap" }}>
                {[
                  { label: "Total",   val: students.length, bg: "var(--mist)",    col: "var(--navy)"    },
                  { label: "Present", val: presentCount,    bg: "#dcfce7",        col: "#166534"        },
                  { label: "Absent",  val: absentCount,     bg: "#fee2e2",        col: "#991b1b"        },
                  { label: "Leave",   val: leaveCount,      bg: "#fef9c3",        col: "#854d0e"        },
                ].map(s => (
                  <div key={s.label} style={{ background: s.bg, borderRadius: 10, padding: "10px 18px", textAlign: "center", minWidth: 80 }}>
                    <div style={{ fontSize: 22, fontWeight: 700, color: s.col }}>{s.val}</div>
                    <div style={{ fontSize: 11, color: s.col, fontWeight: 600, textTransform: "uppercase", letterSpacing: ".06em" }}>{s.label}</div>
                  </div>
                ))}
                <div style={{ display: "flex", gap: 8, alignItems: "center", marginLeft: "auto" }}>
                  <span style={{ fontSize: 12, color: "var(--slate)" }}>Mark all:</span>
                  {["P","A","L"].map(s => (
                    <button key={s} onClick={() => markAll(s)}
                      style={{ padding: "6px 14px", borderRadius: 8, border: "none", cursor: "pointer", fontWeight: 700, fontSize: 12,
                        background: STATUS_COLORS[s], color: STATUS_TEXT[s] }}>
                      {STATUS_LABELS[s]}
                    </button>
                  ))}
                </div>
              </div>

              {/* Student list */}
              <div className="ds-table-wrap" style={{ marginBottom: 20 }}>
                <table className="ds-table">
                  <thead>
                    <tr><th>#</th><th>Roll No</th><th>Student Name</th><th>Status</th><th>Toggle</th></tr>
                  </thead>
                  <tbody>
                    {students.map((s, i) => {
                      const st = records[s.student] || "P";
                      return (
                        <tr key={s.student}>
                          <td style={{ color: "var(--slate)", fontSize: 12 }}>{i + 1}</td>
                          <td><span style={{ fontFamily: "monospace", fontWeight: 700 }}>{s.roll_number}</span></td>
                          <td style={{ fontWeight: 500 }}>{s.student_name}</td>
                          <td>
                            <span style={{ background: STATUS_COLORS[st], color: STATUS_TEXT[st], padding: "4px 14px", borderRadius: 20, fontSize: 12, fontWeight: 700 }}>
                              {STATUS_LABELS[st]}
                            </span>
                          </td>
                          <td>
                            <button onClick={() => toggleStatus(s.student)}
                              style={{ padding: "5px 12px", borderRadius: 8, border: "1px solid var(--border)", background: "var(--mist)", cursor: "pointer", fontSize: 12 }}>
                              P → A → L
                            </button>
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>

              <div style={{ display: "flex", gap: 12, flexWrap: "wrap" }}>
                <button className="ds-btn ds-btn-ghost" onClick={() => submitAttendance(false)} disabled={loading}>
                  💾 Save Draft
                </button>
                <button className="ds-btn ds-btn-gold" onClick={() => submitAttendance(true)} disabled={loading}>
                  {loading ? <><span className="ds-spinner" /> Posting…</> : "📤 Post Attendance"}
                </button>
              </div>
              <p style={{ fontSize: 12, color: "var(--slate)", marginTop: 8 }}>
                Posting will make attendance visible to students and send SMS to absent students' mobile numbers.
              </p>
            </div>
          )}

          {/* Step 4: Done */}
          {step === 4 && (
            <div style={{ textAlign: "center", padding: "60px 20px" }}>
              <div style={{ fontSize: 64, marginBottom: 16 }}>✅</div>
              <div style={{ fontFamily: "'Playfair Display',serif", fontSize: 28, fontWeight: 700, color: "var(--navy)", marginBottom: 8 }}>
                Attendance Posted!
              </div>
              <div style={{ fontSize: 15, color: "var(--slate)", marginBottom: 28 }}>
                {presentCount} present · {absentCount} absent · {leaveCount} on leave
              </div>
              <div style={{ display: "flex", gap: 12, justifyContent: "center" }}>
                <button className="ds-btn ds-btn-primary" onClick={() => { setStep(1); setCourse(null); setMsg({ text: "", type: "" }); }}>
                  Mark Another Session
                </button>
                <button className="ds-btn ds-btn-ghost" onClick={() => setView("history")}>
                  View History
                </button>
              </div>
            </div>
          )}
        </>
      )}

      {/* ── SESSION HISTORY ── */}
      {view === "history" && (
        <div>
          <div className="ds-section-title" style={{ marginBottom: 8 }}>Session History</div>
          <p style={{ fontSize: 13, color: "var(--slate)", marginBottom: 20 }}>All attendance sessions you have taken.</p>

          {/* Course filter */}
          <div style={{ display: "flex", gap: 8, flexWrap: "wrap", marginBottom: 20 }}>
            <button className={"ds-btn ds-btn-sm " + (!selectedCourse ? "ds-btn-primary" : "ds-btn-ghost")}
              onClick={() => { setCourse(null); setSessions([]); }}>All</button>
            {courses.map(c => (
              <button key={c.id}
                className={"ds-btn ds-btn-sm " + (selectedCourse?.id === c.id ? "ds-btn-primary" : "ds-btn-ghost")}
                onClick={async () => {
                  setCourse(c);
                  const res = await api.get(`faculty/sessions/?course=${c.id}`);
                  setSessions(res.data);
                }}>
                {c.code}
              </button>
            ))}
          </div>

          {sessions.length === 0 && <div className="ds-alert ds-alert-info">No sessions recorded yet.</div>}

          <div style={{ display: "flex", flexDirection: "column", gap: 12 }}>
            {sessions.map(s => (
              <div key={s.id} style={{ background: "white", border: "1px solid var(--border)", borderRadius: 14, padding: 20 }}>
                <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", flexWrap: "wrap", gap: 10 }}>
                  <div>
                    <div style={{ fontWeight: 700, fontSize: 14, color: "var(--navy)" }}>{s.course_code} – {s.course_name}</div>
                    <div style={{ fontSize: 13, color: "var(--slate)", marginTop: 2 }}>
                      📅 {s.date} · ⏰ {s.start_time}–{s.end_time}
                      {s.topic && <span> · 📖 {s.topic}</span>}
                    </div>
                  </div>
                  <div style={{ display: "flex", gap: 8, alignItems: "center" }}>
                    <span style={{ background: "#dcfce7", color: "#166534", padding: "3px 10px", borderRadius: 12, fontSize: 12, fontWeight: 700 }}>
                      ✓ {s.present_count}
                    </span>
                    <span style={{ background: "#fee2e2", color: "#991b1b", padding: "3px 10px", borderRadius: 12, fontSize: 12, fontWeight: 700 }}>
                      ✗ {s.absent_count}
                    </span>
                    <span className={"ds-badge " + (s.posted ? "ds-badge-success" : "ds-badge-warn")}>
                      {s.posted ? "Posted" : "Draft"}
                    </span>
                  </div>
                </div>

                {/* Absent students */}
                {s.records?.filter(r => r.status === "A").length > 0 && (
                  <div style={{ marginTop: 12, padding: "10px 14px", background: "#fff5f5", borderRadius: 8, border: "1px solid #fca5a5" }}>
                    <div style={{ fontSize: 11, fontWeight: 700, color: "#991b1b", marginBottom: 6, textTransform: "uppercase", letterSpacing: ".06em" }}>Absent Students</div>
                    <div style={{ display: "flex", gap: 6, flexWrap: "wrap" }}>
                      {s.records.filter(r => r.status === "A").map(r => (
                        <span key={r.id} style={{ background: "#fee2e2", color: "#991b1b", padding: "2px 10px", borderRadius: 12, fontSize: 12 }}>
                          {r.roll_number}
                        </span>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            ))}
          </div>
        </div>
      )}
    </DashboardLayout>
  );
}
