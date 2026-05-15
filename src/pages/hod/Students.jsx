import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import api from "../../api/axios";
import DashboardLayout from "../../components/dashboardlayout";
import "../../design_system.css";

export default function HODStudents() {
  const [students, setStudents]   = useState([]);
  const [classes, setClasses]     = useState([]);
  const [search, setSearch]       = useState("");
  const [tab, setTab]             = useState("list");
  const [uploadFile, setFile]     = useState(null);
  const [uploading, setUploading] = useState(false);
  const [result, setResult]       = useState(null);
  const [form, setForm]           = useState({ roll_number:"", name:"", email:"", department:"", year:"", semester:"", section:"", mobile:"" });
  const [msg, setMsg]             = useState({ text:"", type:"" });
  const navigate = useNavigate();

  useEffect(() => {
    api.get("hod/students/").then(r => setStudents(r.data)).catch(() => {});
    api.get("hod/classes/").then(r => setClasses(r.data)).catch(() => {});
  }, []);

  const upload = async e => {
    e.preventDefault();
    if (!uploadFile) { setMsg({ text:"Select a file.", type:"error" }); return; }
    setUploading(true); setResult(null); setMsg({ text:"", type:"" });
    const fd = new FormData();
    fd.append("excel_file", uploadFile);
    try {
      const res = await api.post("hod/students/upload/", fd, { headers:{ "Content-Type":"multipart/form-data" } });
      setResult(res.data);
      setMsg({ text: res.data.message, type:"success" });
      api.get("hod/students/").then(r => setStudents(r.data));
    } catch (err) { setMsg({ text: err.response?.data?.error || "Upload failed.", type:"error" }); }
    finally { setUploading(false); }
  };

  const addSingle = async e => {
    e.preventDefault(); setMsg({ text:"", type:"" });
    try {
      const res = await api.post("hod/students/add/", form);
      setMsg({ text: res.data.message, type:"success" });
      setForm({ roll_number:"", name:"", email:"", department:"", year:"", semester:"", section:"", mobile:"" });
      api.get("hod/students/").then(r => setStudents(r.data));
    } catch (err) { setMsg({ text: err.response?.data?.error || "Failed.", type:"error" }); }
  };

  const filtered = students.filter(s =>
    s.name.toLowerCase().includes(search.toLowerCase()) ||
    s.roll_number.toLowerCase().includes(search.toLowerCase())
  );

  const navItems = [
    { label:"← Dashboard", active:false, onClick:()=>navigate("/hod/dashboard") },
    { label:"Students",     active:true,  onClick:()=>{} },
  ];

  return (
    <DashboardLayout title="Student Management" navItems={navItems}>
      {msg.text && <div className={"ds-alert ds-alert-"+msg.type} style={{marginBottom:16}}>{msg.text}</div>}

      {/* Tabs */}
      <div style={{display:"flex",gap:8,marginBottom:24}}>
        {[["list","📋 All Students"],["add","➕ Add Single"],["upload","📤 Bulk Upload"]].map(([v,l])=>(
          <button key={v} className={"ds-btn ds-btn-sm "+(tab===v?"ds-btn-primary":"ds-btn-ghost")} onClick={()=>setTab(v)}>{l}</button>
        ))}
      </div>

      {/* List */}
      {tab==="list" && (
        <>
          <div style={{marginBottom:16}}>
            <input className="ds-input" placeholder="Search by name or roll number…" value={search} onChange={e=>setSearch(e.target.value)} style={{maxWidth:360}} />
          </div>
          <div className="ds-table-wrap">
            <table className="ds-table">
              <thead><tr><th>Roll No</th><th>Name</th><th>Email</th><th>Dept</th><th>Year</th><th>Semester</th><th>Section</th><th>Class</th></tr></thead>
              <tbody>
                {filtered.map(s=>(
                  <tr key={s.id}>
                    <td style={{fontFamily:"monospace",fontWeight:700}}>{s.roll_number}</td>
                    <td style={{fontWeight:500}}>{s.name}</td>
                    <td style={{fontSize:12,color:"var(--slate)"}}>{s.email}</td>
                    <td>{s.department}</td>
                    <td style={{textAlign:"center"}}>Year {s.year}</td>
                    <td style={{textAlign:"center"}}>Sem {s.semester}</td>
                    <td style={{textAlign:"center"}}>{s.section||"—"}</td>
                    <td>{s.class||<span style={{color:"var(--slate-light)",fontStyle:"italic"}}>Not enrolled</span>}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <div style={{fontSize:12,color:"var(--slate)",marginTop:10}}>{filtered.length} students</div>
        </>
      )}

      {/* Add single */}
      {tab==="add" && (
        <div style={{maxWidth:600}}>
          <div className="ds-card ds-card-body">
            <div className="ds-card-title" style={{marginBottom:20}}>Add New Student</div>
            <form onSubmit={addSingle} className="ds-form">
              <div className="ds-form-row">
                <div><label className="ds-label">Roll Number *</label><input className="ds-input" value={form.roll_number} onChange={e=>setForm({...form,roll_number:e.target.value})} required placeholder="e.g. B22IT001"/></div>
                <div><label className="ds-label">Full Name *</label><input className="ds-input" value={form.name} onChange={e=>setForm({...form,name:e.target.value})} required placeholder="Full name"/></div>
              </div>
              <div className="ds-form-row">
                <div><label className="ds-label">Email *</label><input className="ds-input" type="email" value={form.email} onChange={e=>setForm({...form,email:e.target.value})} required/></div>
                <div><label className="ds-label">Mobile</label><input className="ds-input" value={form.mobile} onChange={e=>setForm({...form,mobile:e.target.value})} placeholder="+91XXXXXXXXXX"/></div>
              </div>
              <div className="ds-form-row">
                <div><label className="ds-label">Department *</label><input className="ds-input" value={form.department} onChange={e=>setForm({...form,department:e.target.value})} required placeholder="e.g. IT"/></div>
                <div><label className="ds-label">Year *</label><input className="ds-input" type="number" min="1" max="4" value={form.year} onChange={e=>setForm({...form,year:e.target.value})} required/></div>
              </div>
              <div className="ds-form-row">
                <div><label className="ds-label">Semester *</label><input className="ds-input" type="number" min="1" max="8" value={form.semester} onChange={e=>setForm({...form,semester:e.target.value})} required/></div>
                <div><label className="ds-label">Section</label><input className="ds-input" value={form.section} onChange={e=>setForm({...form,section:e.target.value})} placeholder="A or B"/></div>
              </div>
              <button className="ds-btn ds-btn-primary" type="submit" style={{alignSelf:"flex-start"}}>➕ Add Student</button>
            </form>
          </div>
        </div>
      )}

      {/* Bulk upload */}
      {tab==="upload" && (
        <div style={{maxWidth:560}}>
          <div className="ds-card ds-card-body" style={{marginBottom:20}}>
            <div className="ds-card-title" style={{marginBottom:16}}>📤 Bulk Upload Students</div>
            <div className="ds-alert ds-alert-info" style={{marginBottom:16}}>
              <strong>Required columns:</strong> StudentID, Name, Email, Department, Year, Semester, Section<br/>
              Accounts are auto-created and credentials emailed to each student.
            </div>
            <form onSubmit={upload} className="ds-form">
              <input type="file" className="ds-input" accept=".xlsx,.xls,.csv" onChange={e=>setFile(e.target.files[0])} required/>
              <button className="ds-btn ds-btn-gold" type="submit" disabled={uploading}>
                {uploading?<><span className="ds-spinner"/>Uploading…</>:"📤 Upload & Create Accounts"}
              </button>
            </form>
          </div>
          {result && (
            <div className="ds-card ds-card-body">
              <div className="ds-card-title" style={{marginBottom:12}}>Upload Result</div>
              <div className="ds-table-wrap">
                <table className="ds-table">
                  <tbody>
                    <tr><td>Created</td><td style={{fontWeight:700,color:"var(--success)"}}>{result.created}</td></tr>
                    <tr><td>Skipped</td><td style={{color:"var(--slate)"}}>{result.skipped}</td></tr>
                    <tr><td>Errors</td><td style={{color:"var(--danger)"}}>{result.errors?.length||0}</td></tr>
                  </tbody>
                </table>
              </div>
              {result.errors?.map((e,i)=><div key={i} style={{fontSize:12,color:"var(--danger)",marginTop:6}}>• {e}</div>)}
            </div>
          )}
        </div>
      )}
    </DashboardLayout>
  );
}
