import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import api from "../../api/axios";
import DashboardLayout from "../../components/dashboardlayout";
import "../../design_system.css";

export default function FacultyMaterials() {
  const [courses, setCourses]   = useState([]);
  const [selected, setSelected] = useState("");
  const [materials, setMats]    = useState([]);
  const [form, setForm]         = useState({title:"",material_type:"NOTES",file:null});
  const [msg, setMsg]           = useState({text:"",type:""});
  const [uploading, setUploading]= useState(false);
  const navigate = useNavigate();

  useEffect(()=>{ api.get("faculty/materials/").then(r=>setCourses(r.data)).catch(()=>{}); },[]);
  const loadMats = id => { setSelected(id); api.get("faculty/materials/?course="+id).then(r=>setMats(r.data||[])); };

  const upload = async e => {
    e.preventDefault();
    if(!selected){setMsg({text:"Select a course first.",type:"error"});return;}
    setUploading(true);
    const fd=new FormData();
    fd.append("title",form.title);fd.append("material_type",form.material_type);
    fd.append("course",selected);fd.append("file",form.file);
    try {
      const res=await api.post("faculty/materials/",fd,{headers:{"Content-Type":"multipart/form-data"}});
      setMats(p=>[res.data,...p]);setForm({title:"",material_type:"NOTES",file:null});
      setMsg({text:"Uploaded successfully!",type:"success"});
    } catch { setMsg({text:"Upload failed.",type:"error"}); }
    finally { setUploading(false); }
  };

  const del = async id => {
    if(!confirm("Delete this material?"))return;
    await api.delete("faculty/materials/"+id+"/");
    setMats(p=>p.filter(m=>m.id!==id));
  };

  const navItems = [
    {label:"Overview",  active:false, onClick:()=>navigate("/faculty/dashboard")},
    {label:"Attendance",active:false, onClick:()=>navigate("/faculty/attendance")},
    {label:"Marks",     active:false, onClick:()=>navigate("/faculty/marks")},
    {label:"Materials", active:true,  onClick:()=>{}},
  ];

  return (
    <DashboardLayout title="Study Materials" navItems={navItems}>
      <div style={{display:"flex",gap:10,flexWrap:"wrap",marginBottom:24}}>
        {courses.map(c=>(
          <button key={c.id} onClick={()=>loadMats(String(c.id))}
            className={"ds-btn "+(selected===String(c.id)?"ds-btn-primary":"ds-btn-ghost")}>
            {c.code} – {c.name}
          </button>
        ))}
      </div>
      {msg.text&&<div className={"ds-alert ds-alert-"+msg.type} style={{marginBottom:16}}>{msg.text}</div>}
      {selected&&(
        <div className="ds-card ds-card-body" style={{marginBottom:24}}>
          <div className="ds-card-title" style={{marginBottom:16}}>📤 Upload New Material</div>
          <form onSubmit={upload} style={{display:"grid",gridTemplateColumns:"1fr 1fr",gap:14}}>
            <div><label className="ds-label">Title</label><input className="ds-input" value={form.title} onChange={e=>setForm({...form,title:e.target.value})} required placeholder="e.g. Unit 1 Notes"/></div>
            <div><label className="ds-label">Type</label>
              <select className="ds-select" value={form.material_type} onChange={e=>setForm({...form,material_type:e.target.value})}>
                <option value="NOTES">📝 Notes</option><option value="ASSIGNMENT">📋 Assignment</option>
                <option value="TUTORIAL">🎯 Tutorial</option><option value="PREVIOUS">📜 Previous Papers</option>
              </select>
            </div>
            <div style={{gridColumn:"1/-1"}}><label className="ds-label">File</label><input type="file" className="ds-input" onChange={e=>setForm({...form,file:e.target.files[0]})} required/></div>
            <div style={{gridColumn:"1/-1"}}><button className="ds-btn ds-btn-gold" type="submit" disabled={uploading}>{uploading?<><span className="ds-spinner"/>Uploading…</>:"📤 Upload"}</button></div>
          </form>
        </div>
      )}
      {materials.length>0&&(
        <div className="ds-table-wrap">
          <table className="ds-table">
            <thead><tr><th>Title</th><th>Type</th><th>Date</th><th>Download</th><th>Delete</th></tr></thead>
            <tbody>
              {materials.map(m=>(
                <tr key={m.id}>
                  <td style={{fontWeight:500}}>{m.title}</td>
                  <td><span className="ds-badge ds-badge-info">{m.material_type}</span></td>
                  <td style={{fontSize:12,color:"var(--slate)"}}>{new Date(m.created_at).toLocaleDateString()}</td>
                  <td><a href={m.file} target="_blank" rel="noreferrer" className="ds-btn ds-btn-gold ds-btn-sm">⬇</a></td>
                  <td><button onClick={()=>del(m.id)} className="ds-btn ds-btn-danger ds-btn-sm">🗑</button></td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </DashboardLayout>
  );
}
