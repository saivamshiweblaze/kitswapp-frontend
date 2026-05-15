import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import api from "../../api/axios";
import DashboardLayout from "../../components/dashboardlayout";
import "../../design_system.css";

const COMPONENTS = [
  { key:"mid1",   label:"Mid-1"         },
  { key:"mid2",   label:"Mid-2"         },
  { key:"minor1", label:"Minor-1"       },
  { key:"minor2", label:"Minor-2"       },
  { key:"assign1",label:"Assignment-1"  },
  { key:"assign2",label:"Assignment-2"  },
  { key:"cp",     label:"CP"            },
  { key:"crp",    label:"CRP"           },
];

export default function FacultyInternals() {
  const [courses, setCourses]     = useState([]);
  const [selected, setSelected]   = useState(null);
  const [component, setComponent] = useState("mid1");
  const [maxMarks, setMax]        = useState(30);
  const [students, setStudents]   = useState([]);
  const [obtained, setObtained]   = useState({});
  const [courseData, setCourseData] = useState(null);
  const [msg, setMsg]             = useState({ text:"", type:"" });
  const [saving, setSaving]       = useState(false);
  const navigate = useNavigate();

  useEffect(() => {
    api.get("faculty/internals/").then(r => setCourses(r.data)).catch(() => {});
  }, []);

  const loadCourse = async id => {
    setSelected(id); setMsg({ text:"", type:"" });
    const res = await api.get(`faculty/internals/?course=${id}`);
    setCourseData(res.data.course);
    setStudents(res.data.students);
    // Pre-fill existing marks for selected component
    const pre = {};
    res.data.students.forEach(s => {
      const comp = s.internals[component];
      pre[s.student] = comp ? String(comp.obtained) : "";
    });
    setObtained(pre);
  };

  // Refresh obtained when component changes
  useEffect(() => {
    if (!students.length) return;
    const pre = {};
    students.forEach(s => {
      const comp = s.internals[component];
      pre[s.student] = comp ? String(comp.obtained) : "";
    });
    setObtained(pre);
  }, [component]);

  const handleChange = (sid, val) => setObtained(p => ({ ...p, [sid]: val }));

  const save = async () => {
    setSaving(true); setMsg({ text:"", type:"" });
    const records = students.map(s => ({
      student:  s.student,
      obtained: parseFloat(obtained[s.student] || 0),
    }));
    try {
      const res = await api.post("faculty/internals/", {
        course: selected, component, max_marks: maxMarks, records,
      });
      setMsg({ text: res.data.message, type:"success" });
      loadCourse(selected);
    } catch (err) {
      setMsg({ text: err.response?.data?.error || "Failed.", type:"error" });
    } finally { setSaving(false); }
  };

  const navItems = [
    { label:"← Dashboard", active:false, onClick:()=>navigate("/faculty/dashboard") },
    { label:"Internals",    active:true,  onClick:()=>{} },
    { label:"Attendance",   active:false, onClick:()=>navigate("/faculty/attendance") },
    { label:"Marks",        active:false, onClick:()=>navigate("/faculty/marks") },
  ];

  const selComp = COMPONENTS.find(c => c.key === component);

  return (
    <DashboardLayout title="Internal Marks" navItems={navItems}>
      {/* Course selection */}
      <div style={{ display:"flex", gap:10, flexWrap:"wrap", marginBottom:24 }}>
        {courses.map(c => (
          <button key={c.id} onClick={() => loadCourse(String(c.id))}
            className={"ds-btn " + (selected===String(c.id)?"ds-btn-primary":"ds-btn-ghost")}>
            {c.code} – {c.name}
          </button>
        ))}
        {courses.length===0 && <div className="ds-alert ds-alert-info">No courses assigned.</div>}
      </div>

      {selected && (
        <>
          {msg.text && <div className={"ds-alert ds-alert-"+msg.type} style={{ marginBottom:16 }}>{msg.text}</div>}

          {/* Component + max marks selector */}
          <div className="ds-card ds-card-body" style={{ marginBottom:20 }}>
            <div style={{ display:"flex", gap:16, alignItems:"flex-end", flexWrap:"wrap" }}>
              <div style={{ flex:1 }}>
                <label className="ds-label">Select Component</label>
                <div style={{ display:"flex", gap:8, flexWrap:"wrap", marginTop:6 }}>
                  {COMPONENTS.map(c => (
                    <button key={c.key} onClick={() => setComponent(c.key)}
                      style={{ padding:"7px 14px", borderRadius:8, border:"none", cursor:"pointer",
                        fontFamily:"var(--font-body)", fontSize:12, fontWeight:600,
                        background: component===c.key ? "var(--navy)" : "var(--mist)",
                        color: component===c.key ? "white" : "var(--slate)",
                        transition:"all .15s" }}>
                      {c.label}
                      {students.find(s=>s.internals[c.key]) && (
                        <span style={{ marginLeft:4, fontSize:10, opacity:.7 }}>✓</span>
                      )}
                    </button>
                  ))}
                </div>
              </div>
              <div style={{ minWidth:160 }}>
                <label className="ds-label">Max Marks for {selComp?.label}</label>
                <input className="ds-input" type="number" min="1" max="100"
                  value={maxMarks} onChange={e => setMax(parseFloat(e.target.value)||0)} style={{ marginTop:6 }}/>
              </div>
            </div>
          </div>

          {/* Marks entry table */}
          <div style={{ marginBottom:8, display:"flex", justifyContent:"space-between", alignItems:"center" }}>
            <div style={{ fontWeight:600, fontSize:14, color:"var(--navy)" }}>
              {courseData?.code} – {selComp?.label} &nbsp;
              <span style={{ fontSize:12, color:"var(--slate)", fontWeight:400 }}>(Max: {maxMarks})</span>
            </div>
            <button className="ds-btn ds-btn-sm ds-btn-ghost" onClick={() => {
              const all = {}; students.forEach(s => { all[s.student] = ""; }); setObtained(all);
            }}>Clear All</button>
          </div>

          <div className="ds-table-wrap" style={{ marginBottom:16 }}>
            <table className="ds-table">
              <thead>
                <tr>
                  <th>#</th><th>Roll No</th><th>Student Name</th>
                  <th>{selComp?.label} (/{maxMarks})</th>
                  <th>Percentage</th>
                  {COMPONENTS.filter(c=>c.key!==component).slice(0,3).map(c=>(
                    <th key={c.key} style={{fontSize:10}}>{c.label}</th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {students.map((s, i) => {
                  const val = obtained[s.student] ?? "";
                  const pct = val !== "" && maxMarks > 0 ? Math.round((parseFloat(val)/maxMarks)*100) : null;
                  return (
                    <tr key={s.student}>
                      <td style={{ color:"var(--slate)", fontSize:12 }}>{i+1}</td>
                      <td><span style={{ fontFamily:"monospace", fontWeight:700 }}>{s.roll_number}</span></td>
                      <td style={{ fontWeight:500 }}>{s.name}</td>
                      <td>
                        <input type="number" min="0" max={maxMarks} value={val}
                          onChange={e => handleChange(s.student, e.target.value)}
                          style={{ width:80, padding:"6px 10px", borderRadius:8,
                            border:"1.5px solid "+(val!==""&&parseFloat(val)>maxMarks?"#fca5a5":"var(--border)"),
                            fontSize:13, fontWeight:600, textAlign:"center", outline:"none",
                            background: val!==""&&parseFloat(val)>maxMarks?"#fef2f2":"white" }}
                          placeholder="—"/>
                      </td>
                      <td>
                        {pct!==null && (
                          <div style={{ display:"flex", alignItems:"center", gap:6 }}>
                            <div style={{ width:60, height:5, background:"var(--mist)", borderRadius:3, overflow:"hidden" }}>
                              <div style={{ height:"100%", width:`${Math.min(pct,100)}%`,
                                background: pct>=60?"#059669":pct>=40?"#d97706":"#dc2626", borderRadius:3 }}/>
                            </div>
                            <span style={{ fontSize:12, fontWeight:600 }}>{pct}%</span>
                          </div>
                        )}
                      </td>
                      {COMPONENTS.filter(c=>c.key!==component).slice(0,3).map(c=>(
                        <td key={c.key} style={{ fontSize:12, color:"var(--slate)", textAlign:"center" }}>
                          {s.internals[c.key] ? `${s.internals[c.key].obtained}/${s.internals[c.key].max}` : <span style={{color:"var(--slate-light)"}}>—</span>}
                        </td>
                      ))}
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>

          <div style={{ display:"flex", gap:12, alignItems:"center" }}>
            <button className="ds-btn ds-btn-gold" onClick={save} disabled={saving}>
              {saving ? <><span className="ds-spinner"/>Saving…</> : `📤 Post ${selComp?.label} Marks`}
            </button>
            <span style={{ fontSize:12, color:"var(--slate)" }}>
              Exam branch will be notified automatically.
            </span>
          </div>
        </>
      )}
    </DashboardLayout>
  );
}
