import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import api from "../../api/axios";
import DashboardLayout from "../../components/dashboardlayout";
import "../../design_system.css";

export default function FacultyMarks() {
  const [courses, setCourses]   = useState([]);
  const [selected, setSelected] = useState("");
  const [records, setRecords]   = useState([]);
  const [courseInfo, setInfo]   = useState(null);
  const [msg, setMsg]           = useState({text:"",type:""});
  const [loading, setLoading]   = useState(false);
  const navigate = useNavigate();

  useEffect(()=>{ api.get("faculty/marks/").then(r=>setCourses(r.data)).catch(()=>{}); },[]);

  const loadMarks = id => {
    setSelected(id); setMsg({text:"",type:""});
    api.get("faculty/marks/?course="+id).then(r=>{setRecords(r.data.records||[]);setInfo(r.data.course);});
  };

  const handleChange = (i, val) => { const u=[...records]; u[i]={...u[i],marks:val}; setRecords(u); };

  const save = async () => {
    setLoading(true); setMsg({text:"",type:""});
    try {
      const res = await api.post("faculty/marks/",{course:selected,records:records.map(r=>({student:r.student,marks:r.marks}))});
      setMsg({text:`Saved — ${res.data.created} created, ${res.data.updated} updated`,type:"success"});
    } catch { setMsg({text:"Failed to save.",type:"error"}); }
    finally { setLoading(false); }
  };

  const navItems = [
    {label:"Overview",  active:false, onClick:()=>navigate("/faculty/dashboard")},
    {label:"Attendance",active:false, onClick:()=>navigate("/faculty/attendance")},
    {label:"Marks",     active:true,  onClick:()=>{}},
    {label:"Materials", active:false, onClick:()=>navigate("/faculty/materials")},
  ];

  return (
    <DashboardLayout title="Marks Entry" navItems={navItems}>
      <div style={{marginBottom:24}}>
        <div style={{display:"flex",gap:10,flexWrap:"wrap"}}>
          {courses.map(c=>(
            <button key={c.id} onClick={()=>loadMarks(String(c.id))}
              className={"ds-btn "+(selected===String(c.id)?"ds-btn-primary":"ds-btn-ghost")}>
              {c.code} – {c.name}
            </button>
          ))}
        </div>
      </div>

      {msg.text && <div className={"ds-alert ds-alert-"+msg.type} style={{marginBottom:16}}>{msg.text}</div>}

      {courseInfo && (
        <div style={{background:"var(--info-bg)",border:"1px solid #93c5fd",borderRadius:10,padding:"10px 16px",marginBottom:16,fontSize:13,color:"var(--info)"}}>
          📚 {courseInfo.code} · {courseInfo.name} · {records.length} students
        </div>
      )}

      {records.length > 0 && (
        <>
          <div className="ds-table-wrap" style={{marginBottom:16}}>
            <table className="ds-table">
              <thead><tr><th>Roll No</th><th>Student Name</th><th>Marks / 100</th><th>Result</th></tr></thead>
              <tbody>
                {records.map((r,i)=>(
                  <tr key={r.student}>
                    <td><span style={{fontFamily:"monospace",fontWeight:600}}>{r.roll_number}</span></td>
                    <td>{r.student_name}</td>
                    <td>
                      <input type="number" min="0" max="100" value={r.marks} placeholder="—"
                        onChange={e=>handleChange(i,e.target.value)}
                        style={{width:80,padding:"7px 10px",borderRadius:8,border:"1.5px solid "+(r.marks!==""&&r.marks<40?"#fca5a5":"var(--border)"),
                          fontSize:13,fontWeight:600,textAlign:"center",outline:"none",background:r.marks!==""&&r.marks<40?"#fef2f2":"white"}}/>
                    </td>
                    <td>
                      {r.marks!==""&&(
                        <span className={"ds-badge "+(r.marks>=60?"ds-badge-success":r.marks>=40?"ds-badge-warn":"ds-badge-danger")}>
                          {r.marks>=60?"Pass":r.marks>=40?"Borderline":"Fail"}
                        </span>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <button className="ds-btn ds-btn-primary" onClick={save} disabled={loading}>
            {loading?<><span className="ds-spinner"/>Saving…</>:"💾 Save Marks"}
          </button>
        </>
      )}

      {selected && records.length===0 && (
        <div className="ds-alert ds-alert-info">No students enrolled in this course's class.</div>
      )}
    </DashboardLayout>
  );
}
