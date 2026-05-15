import { useState, useEffect, useRef } from "react";
import api from "../../api/axios";
import "../../design_system.css";

const DAYS = ["MON","TUE","WED","THU","FRI","SAT"];
const DAY_LABELS = { MON:"Monday", TUE:"Tuesday", WED:"Wednesday", THU:"Thursday", FRI:"Friday", SAT:"Saturday" };
const STATUS_COL = { P:"#dcfce7", A:"#fee2e2", L:"#fef9c3" };
const STATUS_TEXT = { P:"#166534", A:"#991b1b", L:"#854d0e" };
const STATUS_LABEL = { P:"Present", A:"Absent", L:"Leave" };

/* ── Avatar ── */
function Avatar({ photo, initials, size = 80, style = {} }) {
  const colors = ["#0a1628","#1a3560","#c9a84c","#059669","#dc2626","#7c3aed"];
  const color  = colors[initials?.charCodeAt(0) % colors.length] || "#0a1628";
  return photo ? (
    <img src={photo} alt={initials} style={{ width:size, height:size, borderRadius:"50%", objectFit:"cover", ...style }} />
  ) : (
    <div style={{ width:size, height:size, borderRadius:"50%", background:color,
      display:"flex", alignItems:"center", justifyContent:"center",
      color:"white", fontWeight:700, fontSize:size*0.35, flexShrink:0, ...style }}>
      {initials}
    </div>
  );
}

/* ── Student Card ── */
function StudentCard({ student, onClick }) {
  return (
    <div onClick={() => onClick(student)}
      style={{ background:"white", borderRadius:16, padding:20, textAlign:"center",
        border:"1px solid var(--border)", cursor:"pointer", transition:"all .2s",
        display:"flex", flexDirection:"column", alignItems:"center", gap:10 }}
      onMouseEnter={e => { e.currentTarget.style.transform="translateY(-4px)"; e.currentTarget.style.boxShadow="0 12px 32px rgba(10,22,40,.1)"; e.currentTarget.style.borderColor="var(--gold)"; }}
      onMouseLeave={e => { e.currentTarget.style.transform=""; e.currentTarget.style.boxShadow=""; e.currentTarget.style.borderColor="var(--border)"; }}>
      <Avatar photo={student.photo} initials={student.initials} size={72} />
      <div>
        <div style={{ fontWeight:700, fontSize:13, color:"var(--navy)", marginBottom:2 }}>{student.name}</div>
        <div style={{ fontSize:11, fontFamily:"monospace", color:"var(--gold)", fontWeight:600 }}>{student.roll_number}</div>
        <div style={{ fontSize:11, color:"var(--slate)", marginTop:3 }}>{student.department} · Year {student.year}</div>
        {student.section && <div style={{ fontSize:10, color:"var(--slate-light)" }}>Section {student.section}</div>}
      </div>
    </div>
  );
}

/* ── Modal Tab Button ── */
function TabBtn({ label, active, onClick }) {
  return (
    <button onClick={onClick} style={{ padding:"8px 16px", borderRadius:8, border:"none", cursor:"pointer",
      fontFamily:"'DM Sans',sans-serif", fontSize:13, fontWeight: active ? 600 : 400,
      background: active ? "var(--navy)" : "transparent",
      color: active ? "white" : "var(--slate)", transition:"all .2s" }}>
      {label}
    </button>
  );
}

/* ── Student Detail Modal ── */
function StudentModal({ student, onClose }) {
  const [detail, setDetail]     = useState(null);
  const [tab, setTab]           = useState("info");
  const [uploading, setUploading] = useState(false);
  const fileRef = useRef();

  useEffect(() => {
    api.get(`students/${student.id}/detail/`)
      .then(r => setDetail(r.data))
      .catch(() => {});
  }, [student.id]);

  const uploadPhoto = async e => {
    const file = e.target.files[0]; if (!file) return;
    setUploading(true);
    const fd = new FormData(); fd.append("photo", file);
    try {
      const res = await api.post(`students/${student.profile_id}/photo/`, fd, { headers:{"Content-Type":"multipart/form-data"} });
      setDetail(d => ({ ...d, student: { ...d.student, photo: res.data.photo } }));
    } catch {} finally { setUploading(false); }
  };

  const st = detail?.student || student;
  const ov = detail?.overall || {};

  // Overall attendance color
  const attColor = ov.attendance_pct >= 75 ? "#059669" : ov.attendance_pct >= 60 ? "#d97706" : "#dc2626";

  return (
    <div style={{ position:"fixed", inset:0, background:"rgba(10,22,40,.6)", zIndex:1000,
      display:"flex", alignItems:"center", justifyContent:"center", padding:20, backdropFilter:"blur(4px)" }}
      onClick={e => e.target === e.currentTarget && onClose()}>

      <div style={{ background:"white", borderRadius:20, width:"100%", maxWidth:820,
        maxHeight:"90vh", overflow:"hidden", display:"flex", flexDirection:"column",
        boxShadow:"0 24px 64px rgba(10,22,40,.25)", animation:"fadeUp .3s ease" }}>

        {/* Header */}
        <div style={{ background:"linear-gradient(135deg,#0a1628,#1a3560)", padding:"24px 28px",
          display:"flex", gap:20, alignItems:"flex-start", position:"relative" }}>
          <div style={{ position:"relative", flexShrink:0 }}>
            <Avatar photo={st.photo} initials={st.initials} size={80}
              style={{ border:"3px solid rgba(201,168,76,.5)" }} />
            <button onClick={() => fileRef.current?.click()}
              style={{ position:"absolute", bottom:0, right:0, width:24, height:24,
                background:"var(--gold)", border:"none", borderRadius:"50%", cursor:"pointer",
                fontSize:12, display:"flex", alignItems:"center", justifyContent:"center" }}
              title="Upload photo">
              {uploading ? "…" : "📷"}
            </button>
            <input ref={fileRef} type="file" accept="image/*" style={{ display:"none" }} onChange={uploadPhoto} />
          </div>

          <div style={{ flex:1 }}>
            <div style={{ fontFamily:"'Playfair Display',serif", fontSize:22, fontWeight:700, color:"white", marginBottom:4 }}>{st.name}</div>
            <div style={{ fontSize:13, color:"rgba(255,255,255,.6)", marginBottom:10 }}>
              {st.roll_number} · {st.department} · Year {st.year} · Sem {st.semester}{st.section ? ` · Section ${st.section}` : ""}
            </div>
            {/* Overall stats */}
            <div style={{ display:"flex", gap:16, flexWrap:"wrap" }}>
              {[
                { label:"Overall Attendance", val: ov.attendance_pct != null ? `${ov.attendance_pct}%` : "—", color: attColor },
                { label:"Overall Score",      val: ov.marks_pct != null ? `${ov.marks_pct}%` : "—", color:"#c9a84c" },
                { label:"Subjects",           val: ov.subjects_count ?? "—", color:"rgba(255,255,255,.8)" },
                { label:"Class",              val: detail?.class || "—", color:"rgba(255,255,255,.8)" },
              ].map(s => (
                <div key={s.label} style={{ background:"rgba(255,255,255,.08)", borderRadius:10, padding:"8px 14px", textAlign:"center" }}>
                  <div style={{ fontSize:18, fontWeight:700, color:s.color, lineHeight:1 }}>{s.val}</div>
                  <div style={{ fontSize:10, color:"rgba(255,255,255,.45)", marginTop:2, textTransform:"uppercase", letterSpacing:".06em" }}>{s.label}</div>
                </div>
              ))}
            </div>
          </div>

          <button onClick={onClose} style={{ position:"absolute", top:16, right:16,
            background:"rgba(255,255,255,.1)", border:"none", color:"white", width:32, height:32,
            borderRadius:"50%", cursor:"pointer", fontSize:16, display:"flex", alignItems:"center", justifyContent:"center" }}>✕</button>
        </div>

        {/* Tabs */}
        <div style={{ display:"flex", gap:4, padding:"12px 24px", borderBottom:"1px solid var(--border)", background:"var(--off-white)" }}>
          {[["info","ℹ️ Info"],["attendance","✅ Attendance"],["marks","📊 Marks"],["timetable","🗓️ Timetable"],["courses","📚 Courses"]].map(([k,l]) => (
            <TabBtn key={k} label={l} active={tab===k} onClick={() => setTab(k)} />
          ))}
        </div>

        {/* Content */}
        <div style={{ flex:1, overflowY:"auto", padding:"24px 28px" }}>
          {!detail && <div style={{ textAlign:"center", padding:40, color:"var(--slate)" }}>Loading…</div>}

          {detail && tab === "info" && (
            <div>
              <div style={{ display:"grid", gridTemplateColumns:"1fr 1fr", gap:12 }}>
                {[
                  ["👤 Full Name",   st.name],
                  ["🎓 Roll Number", st.roll_number],
                  ["📧 Email",       st.email],
                  ["📱 Mobile",      st.mobile || "—"],
                  ["🏛️ Department",  st.department],
                  ["📅 Year",        `Year ${st.year}`],
                  ["📖 Semester",    `Semester ${st.semester}`],
                  ["🔤 Section",     st.section || "—"],
                  ["🏫 Class",       detail.class || "Not enrolled"],
                ].map(([label, val]) => (
                  <div key={label} style={{ padding:"12px 16px", background:"var(--mist)", borderRadius:10 }}>
                    <div style={{ fontSize:11, color:"var(--slate)", fontWeight:600, textTransform:"uppercase", letterSpacing:".06em", marginBottom:3 }}>{label}</div>
                    <div style={{ fontWeight:600, color:"var(--navy)", fontSize:13 }}>{val}</div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {detail && tab === "attendance" && (
            <div>
              {/* Summary table */}
              <div style={{ fontWeight:600, fontSize:14, color:"var(--navy)", marginBottom:12 }}>Attendance Summary</div>
              <table style={{ width:"100%", borderCollapse:"collapse", fontSize:13, marginBottom:24 }}>
                <thead>
                  <tr style={{ background:"var(--navy)" }}>
                    {["Course","Subject","Present","Total","Percentage","Status"].map(h => (
                      <th key={h} style={{ padding:"10px 14px", textAlign:"left", color:"rgba(255,255,255,.7)", fontSize:11, fontWeight:600, textTransform:"uppercase", letterSpacing:".06em" }}>{h}</th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {detail.attendance.map((a, i) => {
                    const pct = a.percentage;
                    const needed = pct < 75 && a.total_classes > 0
                      ? Math.ceil((0.75 * a.total_classes - a.present_count) / 0.25) : 0;
                    return (
                      <tr key={i} style={{ borderBottom:"1px solid var(--border)", background: i%2===0?"white":"var(--mist)" }}>
                        <td style={{ padding:"11px 14px", fontFamily:"monospace", fontWeight:700 }}>{a.course__code}</td>
                        <td style={{ padding:"11px 14px" }}>{a.course__name}</td>
                        <td style={{ padding:"11px 14px", textAlign:"center" }}>{a.present_count}</td>
                        <td style={{ padding:"11px 14px", textAlign:"center" }}>{a.total_classes}</td>
                        <td style={{ padding:"11px 14px" }}>
                          <div style={{ display:"flex", alignItems:"center", gap:8 }}>
                            <div style={{ flex:1, height:6, background:"var(--mist)", borderRadius:3, overflow:"hidden" }}>
                              <div style={{ height:"100%", width:`${pct}%`, background: pct<75?"#dc2626":pct<85?"#d97706":"#059669", borderRadius:3 }}/>
                            </div>
                            <span style={{ fontWeight:700, color: pct<75?"#dc2626":"var(--navy)", minWidth:40 }}>{pct}%</span>
                          </div>
                          {needed > 0 && <div style={{ fontSize:10, color:"#991b1b", marginTop:3 }}>⚠ Attend {needed} more to reach 75%</div>}
                        </td>
                        <td style={{ padding:"11px 14px" }}>
                          <span style={{ padding:"3px 10px", borderRadius:12, fontSize:11, fontWeight:700,
                            background: pct<75?"#fee2e2":pct<85?"#fef9c3":"#dcfce7",
                            color: pct<75?"#991b1b":pct<85?"#854d0e":"#166534" }}>
                            {pct<75?"⚠ Low":pct<85?"Fair":"✓ Good"}
                          </span>
                        </td>
                      </tr>
                    );
                  })}
                  {detail.attendance.length===0 && <tr><td colSpan={6} style={{ padding:20, textAlign:"center", color:"var(--slate)" }}>No attendance data yet.</td></tr>}
                </tbody>
              </table>

              {/* Session history */}
              <div style={{ fontWeight:600, fontSize:14, color:"var(--navy)", marginBottom:10 }}>Session History (Last 30)</div>
              <div style={{ display:"flex", flexDirection:"column", gap:8 }}>
                {detail.sessions.map((s, i) => (
                  <div key={i} style={{ display:"flex", justifyContent:"space-between", alignItems:"center",
                    background:"white", border:"1px solid var(--border)",
                    borderLeft:`4px solid ${STATUS_COL[s.status]?.replace("rgba","") || "#e2e8f0"}`,
                    borderRadius:10, padding:"10px 14px", gap:10, flexWrap:"wrap" }}>
                    <div>
                      <div style={{ fontWeight:600, fontSize:12, color:"var(--navy)" }}>{s.course_code} · {s.course_name}</div>
                      <div style={{ fontSize:11, color:"var(--slate)" }}>📅 {s.date} · ⏰ {s.start_time}{s.topic ? ` · ${s.topic}` : ""}</div>
                    </div>
                    <span style={{ padding:"4px 14px", borderRadius:20, fontSize:12, fontWeight:700,
                      background:STATUS_COL[s.status]||"#f1f5f9", color:STATUS_TEXT[s.status]||"#334155" }}>
                      {s.status==="P"?"✓ Present":s.status==="A"?"✗ Absent":"◎ Leave"}
                    </span>
                  </div>
                ))}
                {detail.sessions.length===0 && <div style={{ color:"var(--slate)", fontSize:13 }}>No session records yet.</div>}
              </div>
            </div>
          )}

          {detail && tab === "marks" && (
            <div>
              <table style={{ width:"100%", borderCollapse:"collapse", fontSize:13 }}>
                <thead>
                  <tr style={{ background:"var(--navy)" }}>
                    {["Course","Subject","Marks","Max","Percentage","Grade"].map(h => (
                      <th key={h} style={{ padding:"10px 14px", textAlign:"left", color:"rgba(255,255,255,.7)", fontSize:11, fontWeight:600, textTransform:"uppercase", letterSpacing:".06em" }}>{h}</th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {detail.marks.map((m, i) => {
                    const max  = m.course__max_marks || 100;
                    const pct  = Math.round((m.marks / max) * 100);
                    const grade = pct>=90?"O":pct>=80?"A+":pct>=70?"A":pct>=60?"B+":pct>=50?"B":pct>=40?"C":"F";
                    const gcol  = pct>=60?"#dcfce7":pct>=40?"#fef9c3":"#fee2e2";
                    const gtcol = pct>=60?"#166534":pct>=40?"#854d0e":"#991b1b";
                    return (
                      <tr key={i} style={{ borderBottom:"1px solid var(--border)", background: i%2===0?"white":"var(--mist)" }}>
                        <td style={{ padding:"12px 14px", fontFamily:"monospace", fontWeight:700 }}>{m.course__code}</td>
                        <td style={{ padding:"12px 14px" }}>{m.course__name}</td>
                        <td style={{ padding:"12px 14px", fontFamily:"'Playfair Display',serif", fontSize:20, fontWeight:700, color:"var(--navy)" }}>{m.marks}</td>
                        <td style={{ padding:"12px 14px", color:"var(--slate)", fontSize:12 }}>{max}</td>
                        <td style={{ padding:"12px 14px" }}>
                          <div style={{ display:"flex", alignItems:"center", gap:8 }}>
                            <div style={{ flex:1, height:6, background:"var(--mist)", borderRadius:3, overflow:"hidden" }}>
                              <div style={{ height:"100%", width:`${pct}%`, background: pct>=60?"#059669":pct>=40?"#d97706":"#dc2626", borderRadius:3 }}/>
                            </div>
                            <span style={{ fontWeight:600, minWidth:40, fontSize:12 }}>{pct}%</span>
                          </div>
                        </td>
                        <td style={{ padding:"12px 14px" }}>
                          <span style={{ padding:"4px 12px", borderRadius:12, fontSize:12, fontWeight:700, background:gcol, color:gtcol }}>{grade}</span>
                        </td>
                      </tr>
                    );
                  })}
                  {detail.marks.length===0 && <tr><td colSpan={6} style={{ padding:20, textAlign:"center", color:"var(--slate)" }}>No marks entered yet.</td></tr>}
                </tbody>
              </table>
            </div>
          )}

          {detail && tab === "timetable" && (
            <div>
              {DAYS.map(day => {
                const slots = detail.timetable.filter(t => t.day === day);
                if (!slots.length) return null;
                return (
                  <div key={day} style={{ marginBottom:20 }}>
                    <div style={{ fontSize:11, fontWeight:700, textTransform:"uppercase", letterSpacing:".1em", color:"var(--slate)", marginBottom:8 }}>{DAY_LABELS[day]}</div>
                    <table style={{ width:"100%", borderCollapse:"collapse", fontSize:13 }}>
                      <thead>
                        <tr style={{ background:"var(--navy)" }}>
                          {["Period","Time","Course","Subject","Faculty"].map(h => (
                            <th key={h} style={{ padding:"8px 14px", textAlign:"left", color:"rgba(255,255,255,.7)", fontSize:11, fontWeight:600 }}>{h}</th>
                          ))}
                        </tr>
                      </thead>
                      <tbody>
                        {slots.map((s, i) => (
                          <tr key={i} style={{ borderBottom:"1px solid var(--border)", background: i%2===0?"white":"var(--mist)" }}>
                            <td style={{ padding:"10px 14px", textAlign:"center", fontWeight:700 }}>P{s.period}</td>
                            <td style={{ padding:"10px 14px", fontSize:12, color:"var(--slate)" }}>{s.start_time} – {s.end_time}</td>
                            <td style={{ padding:"10px 14px", fontFamily:"monospace", fontWeight:700, color:"var(--gold)" }}>{s.course_code}</td>
                            <td style={{ padding:"10px 14px" }}>{s.course_name}</td>
                            <td style={{ padding:"10px 14px", fontSize:12, color:"var(--slate)" }}>👨‍🏫 {s.faculty_name}</td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                );
              })}
              {detail.timetable.length===0 && <div style={{ color:"var(--slate)", fontSize:13 }}>No timetable assigned yet.</div>}
            </div>
          )}

          {detail && tab === "courses" && (
            <div>
              <table style={{ width:"100%", borderCollapse:"collapse", fontSize:13 }}>
                <thead>
                  <tr style={{ background:"var(--navy)" }}>
                    {["Code","Course Name","Type","Credits","Max Marks"].map(h => (
                      <th key={h} style={{ padding:"10px 14px", textAlign:"left", color:"rgba(255,255,255,.7)", fontSize:11, fontWeight:600, textTransform:"uppercase", letterSpacing:".06em" }}>{h}</th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {detail.courses.map((c, i) => (
                    <tr key={i} style={{ borderBottom:"1px solid var(--border)", background: i%2===0?"white":"var(--mist)" }}>
                      <td style={{ padding:"12px 14px", fontFamily:"monospace", fontWeight:700, color:"var(--navy)" }}>{c.code}</td>
                      <td style={{ padding:"12px 14px", fontWeight:500 }}>{c.name}</td>
                      <td style={{ padding:"12px 14px" }}>
                        <span style={{ padding:"3px 10px", borderRadius:12, fontSize:11, fontWeight:700,
                          background: c.course_type==="Theory"?"#dbeafe":c.course_type==="Lab"?"#dcfce7":"#fef9c3",
                          color: c.course_type==="Theory"?"#1e40af":c.course_type==="Lab"?"#166534":"#854d0e" }}>
                          {c.course_type}
                        </span>
                      </td>
                      <td style={{ padding:"12px 14px", textAlign:"center" }}>{c.credits}</td>
                      <td style={{ padding:"12px 14px", textAlign:"center" }}>{c.max_marks}</td>
                    </tr>
                  ))}
                  {detail.courses.length===0 && <tr><td colSpan={5} style={{ padding:20, textAlign:"center", color:"var(--slate)" }}>No courses enrolled.</td></tr>}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

/* ── Main Student Grid Component ── */
export default function StudentGrid({ classId }) {
  const [students, setStudents] = useState([]);
  const [classes, setClasses]   = useState([]);
  const [selClass, setSelClass] = useState(classId || "");
  const [search, setSearch]     = useState("");
  const [selected, setSelected] = useState(null);
  const [loading, setLoading]   = useState(true);

  const load = (cid) => {
    setLoading(true);
    const q = cid ? `?class_id=${cid}` : "";
    api.get(`students/grid/${q}`)
      .then(r => setStudents(r.data.filter(s => s.id !== null)))
      .catch(() => {})
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    api.get("hod/classes/").then(r => setClasses(r.data)).catch(() => {});
    load(classId || "");
  }, []);

  const filtered = students.filter(s =>
    s.name.toLowerCase().includes(search.toLowerCase()) ||
    s.roll_number.toLowerCase().includes(search.toLowerCase()) ||
    s.department.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div>
      <div style={{ display:"flex", alignItems:"center", justifyContent:"space-between", marginBottom:20, flexWrap:"wrap", gap:12 }}>
        <div>
          <div style={{ fontFamily:"'Playfair Display',serif", fontSize:20, fontWeight:700, color:"var(--navy)", marginBottom:2 }}>
            👥 Student Directory
          </div>
          <div style={{ fontSize:13, color:"var(--slate)" }}>{filtered.length} students</div>
        </div>
        <div style={{ display:"flex", gap:10, flexWrap:"wrap" }}>
          <input className="ds-input" placeholder="🔍 Search name, roll, dept…" value={search}
            onChange={e => setSearch(e.target.value)} style={{ width:220 }} />
          <select className="ds-select" value={selClass}
            onChange={e => { setSelClass(e.target.value); load(e.target.value); }} style={{ width:180 }}>
            <option value="">All Classes</option>
            {classes.map(c => <option key={c.id} value={c.id}>{c.name}</option>)}
          </select>
        </div>
      </div>

      {loading && (
        <div style={{ display:"grid", gridTemplateColumns:"repeat(auto-fill,minmax(160px,1fr))", gap:14 }}>
          {[1,2,3,4,5,6,7,8].map(i => <div key={i} className="ds-skeleton" style={{ height:160, borderRadius:16 }}/>)}
        </div>
      )}

      {!loading && filtered.length === 0 && (
        <div style={{ textAlign:"center", padding:"60px 20px", color:"var(--slate)" }}>
          <div style={{ fontSize:48, marginBottom:12 }}>👥</div>
          <div style={{ fontSize:16, fontWeight:600, color:"var(--navy)", marginBottom:4 }}>No students found</div>
          <div style={{ fontSize:13 }}>Try a different search or class filter.</div>
        </div>
      )}

      <div style={{ display:"grid", gridTemplateColumns:"repeat(auto-fill,minmax(160px,1fr))", gap:14 }}>
        {filtered.map(s => <StudentCard key={s.id} student={s} onClick={setSelected} />)}
      </div>

      {selected && <StudentModal student={selected} onClose={() => setSelected(null)} />}
    </div>
  );
}
