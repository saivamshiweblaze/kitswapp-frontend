import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import api from "../../api/axios";
import DashboardLayout from "../../components/dashboardlayout";
import "../../design_system.css";

const GRADE_COLORS = { O:"#dcfce7", "A+":"#dbeafe", A:"#ede9fe", "B+":"#fef9c3", B:"#ffedd5", C:"#fee2e2", D:"#fce7f3", F:"#fee2e2", Ab:"#f1f5f9" };
const GRADE_TEXT   = { O:"#166534", "A+":"#1e40af", A:"#5b21b6", "B+":"#854d0e", B:"#9a3412", C:"#991b1b", D:"#9d174d", F:"#991b1b", Ab:"#64748b" };

export default function ExamDashboard() {
  const [courses, setCourses]      = useState([]);
  const [selected, setSelected]    = useState(null);
  const [courseData, setCourseData]= useState(null);
  const [maxExt, setMaxExt]        = useState(75);
  const [extMarks, setExtMarks]    = useState({});
  const [msg, setMsg]              = useState({ text:"", type:"" });
  const [saving, setSaving]        = useState(false);
  const [tab, setTab]              = useState("entry");
  const [inbox, setInbox]          = useState([]);

  useEffect(() => {
    api.get("exam/results/").then(r => setCourses(r.data)).catch(() => {});
    api.get("inbox/?box=inbox").then(r => setInbox(r.data.filter(m=>!m.is_read))).catch(() => {});
  }, []);

  const loadCourse = async id => {
    setSelected(id); setMsg({ text:"", type:"" });
    const res = await api.get(`exam/results/?course=${id}`);
    setCourseData(res.data);
    const pre = {};
    res.data.students.forEach(s => { pre[s.student] = s.external ? String(s.external.obtained) : ""; });
    setExtMarks(pre);
  };

  const saveExternal = async () => {
    setSaving(true); setMsg({ text:"", type:"" });
    const records = courseData.students.map(s => ({ student: s.student, obtained_ext: parseFloat(extMarks[s.student]||0) }));
    try {
      const res = await api.post("exam/results/", { action:"external", course:selected, semester:courseData.course.semester, max_external:maxExt, records });
      setMsg({ text:res.data.message, type:"success" }); loadCourse(selected);
    } catch(err){ setMsg({ text:err.response?.data?.error||"Failed.", type:"error" }); }
    finally { setSaving(false); }
  };

  const publishResults = async () => {
    if (!window.confirm("Publish results to students?")) return;
    setSaving(true);
    try {
      const res = await api.post("exam/results/", { action:"publish", semester:courseData.course.semester, courses:[parseInt(selected)] });
      setMsg({ text:res.data.message, type:"success" }); loadCourse(selected);
    } catch { setMsg({ text:"Publish failed.", type:"error" }); }
    finally { setSaving(false); }
  };

  const navItems = [
    { label:"Results Entry", active:tab==="entry", onClick:()=>setTab("entry") },
    { label:"Inbox",         active:tab==="inbox", onClick:()=>setTab("inbox"), badge:inbox.length||undefined },
  ];

  return (
    <DashboardLayout title="Examination Branch" navItems={navItems}>
      {tab==="inbox" && (
        <div>
          <div className="ds-section-title" style={{marginBottom:16}}>📬 Faculty Notifications</div>
          {inbox.length===0 && <div className="ds-alert ds-alert-info">No new notifications.</div>}
          {inbox.map(m=>(
            <div key={m.id} style={{background:"white",border:"1px solid var(--border)",borderLeft:"4px solid var(--gold)",borderRadius:12,padding:"14px 18px",marginBottom:10}}>
              <div style={{fontWeight:600,fontSize:13,color:"var(--navy)"}}>{m.subject}</div>
              <div style={{fontSize:12,color:"var(--slate)",marginTop:4}}>{m.sender_name} · {new Date(m.created_at).toLocaleString()}</div>
              <div style={{fontSize:13,color:"var(--navy)",marginTop:8,whiteSpace:"pre-line"}}>{m.body}</div>
            </div>
          ))}
        </div>
      )}
      {tab==="entry" && (
        <>
          <div style={{marginBottom:20}}>
            <div className="ds-section-title" style={{marginBottom:12}}>Select Course</div>
            <div style={{display:"flex",gap:10,flexWrap:"wrap"}}>
              {courses.map(c=>(
                <button key={c.id} onClick={()=>loadCourse(String(c.id))}
                  className={"ds-btn "+(selected===String(c.id)?"ds-btn-primary":"ds-btn-ghost")}
                  style={{display:"flex",flexDirection:"column",alignItems:"flex-start",gap:2}}>
                  <span style={{fontFamily:"monospace",fontWeight:700}}>{c.code}</span>
                  <span style={{fontSize:11,opacity:.7}}>{c.name} · Sem {c.semester}</span>
                </button>
              ))}
            </div>
          </div>
          {selected && courseData && (
            <>
              {msg.text && <div className={"ds-alert ds-alert-"+msg.type} style={{marginBottom:16}}>{msg.text}</div>}
              <div className="ds-card ds-card-body" style={{marginBottom:20}}>
                <div style={{display:"flex",gap:20,alignItems:"flex-end",flexWrap:"wrap"}}>
                  <div>
                    <div style={{fontWeight:700,fontSize:15,color:"var(--navy)"}}>{courseData.course.code} – {courseData.course.name}</div>
                    <div style={{fontSize:12,color:"var(--slate)"}}>Semester {courseData.course.semester} · {courseData.course.credits} Credits</div>
                  </div>
                  <div style={{minWidth:180}}>
                    <label className="ds-label">Max External Marks</label>
                    <input className="ds-input" type="number" value={maxExt} onChange={e=>setMaxExt(parseFloat(e.target.value)||75)} style={{marginTop:6}}/>
                  </div>
                  <div style={{fontSize:12,color:"var(--slate)",padding:"8px 14px",background:"var(--mist)",borderRadius:8,lineHeight:1.8}}>
                    Internal: 25 marks (scaled)<br/>External: {maxExt} marks<br/>Total: 100 marks
                  </div>
                </div>
              </div>
              <div className="ds-table-wrap" style={{marginBottom:16}}>
                <table className="ds-table">
                  <thead><tr><th>#</th><th>Roll No</th><th>Name</th><th>Internal (/25)</th><th>External (/{maxExt})</th><th>Total (/100)</th><th>Grade</th><th>Status</th></tr></thead>
                  <tbody>
                    {courseData.students.map((s,i)=>{
                      const ext=parseFloat(extMarks[s.student]||0);
                      const total=s.internal_25+ext;
                      const result=s.result;
                      return (
                        <tr key={s.student}>
                          <td style={{color:"var(--slate)",fontSize:12}}>{i+1}</td>
                          <td><span style={{fontFamily:"monospace",fontWeight:700}}>{s.roll_number}</span></td>
                          <td style={{fontWeight:500}}>{s.name}</td>
                          <td><span style={{fontWeight:700}}>{s.internal_25}</span><span style={{fontSize:11,color:"var(--slate)"}}> /25</span></td>
                          <td>
                            <input type="number" min="0" max={maxExt} value={extMarks[s.student]??""} onChange={e=>setExtMarks(p=>({...p,[s.student]:e.target.value}))}
                              style={{width:80,padding:"6px 10px",borderRadius:8,border:"1.5px solid var(--border)",fontSize:13,fontWeight:600,textAlign:"center",outline:"none"}} placeholder="—"/>
                          </td>
                          <td><span style={{fontFamily:"'Playfair Display',serif",fontSize:18,fontWeight:700,color:"var(--navy)"}}>{extMarks[s.student]!==""?total.toFixed(1):"—"}</span></td>
                          <td>{result?<span style={{padding:"4px 12px",borderRadius:12,fontSize:12,fontWeight:700,background:GRADE_COLORS[result.grade]||"#f1f5f9",color:GRADE_TEXT[result.grade]||"#334155"}}>{result.grade}</span>:<span style={{color:"var(--slate-light)"}}>—</span>}</td>
                          <td>{result?<span className={"ds-badge "+(result.is_pass?"ds-badge-success":"ds-badge-danger")}>{result.is_pass?"Pass":"Fail"}</span>:<span style={{color:"var(--slate-light)"}}>—</span>}</td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
              <div style={{display:"flex",gap:12,flexWrap:"wrap",alignItems:"center"}}>
                <button className="ds-btn ds-btn-primary" onClick={saveExternal} disabled={saving}>
                  {saving?<><span className="ds-spinner"/>Saving…</>:"💾 Save & Compute Results"}
                </button>
                <button className="ds-btn ds-btn-gold" onClick={publishResults} disabled={saving}>🌐 Publish to Students</button>
                <span style={{fontSize:12,color:"var(--slate)"}}>Students get inbox notification with SGPA & CGPA on publish.</span>
              </div>
            </>
          )}
        </>
      )}
    </DashboardLayout>
  );
}
