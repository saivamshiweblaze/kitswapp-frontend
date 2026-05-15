import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import api from "../../api/axios";
import DashboardLayout from "../../components/dashboardlayout";
import "../../design_system.css";

const STATUS_BADGE = { pending:"ds-badge-warn", approved:"ds-badge-success", rejected:"ds-badge-danger" };
const STATUS_LABEL = { pending:"⏳ Pending", approved:"✓ Approved", rejected:"✗ Rejected" };

export default function StudentProjects() {
  const [published, setPublished] = useState([]);
  const [mine, setMine]           = useState([]);
  const [tab, setTab]             = useState("browse");
  const [form, setForm]           = useState({ title:"", description:"", team_members:"", link:"", file:null });
  const [msg, setMsg]             = useState({ text:"", type:"" });
  const [submitting, setSubmitting] = useState(false);
  const navigate = useNavigate();

  useEffect(() => {
    api.get("projects/").then(r => setPublished(r.data)).catch(() => {});
    api.get("projects/?mine=true").then(r => setMine(r.data)).catch(() => {});
  }, []);

  const submit = async e => {
    e.preventDefault(); setSubmitting(true); setMsg({ text:"", type:"" });
    const fd = new FormData();
    fd.append("title", form.title);
    fd.append("description", form.description);
    fd.append("team_members", form.team_members);
    if (form.link) fd.append("link", form.link);
    if (form.file) fd.append("file", form.file);
    try {
      await api.post("projects/", fd, { headers:{ "Content-Type":"multipart/form-data" } });
      setMsg({ text:"Project submitted successfully! HOD has been notified.", type:"success" });
      setForm({ title:"", description:"", team_members:"", link:"", file:null });
      api.get("projects/?mine=true").then(r => setMine(r.data));
      setTab("mine");
    } catch (err) { setMsg({ text: err.response?.data?.error || "Submission failed.", type:"error" }); }
    finally { setSubmitting(false); }
  };

  const navItems = [
    { label:"← Dashboard", active:false, onClick:()=>navigate("/student/dashboard") },
    { label:"Projects",     active:true,  onClick:()=>{} },
  ];

  return (
    <DashboardLayout title="Projects" navItems={navItems}>
      {msg.text && <div className={"ds-alert ds-alert-"+msg.type} style={{marginBottom:16}}>{msg.text}</div>}

      <div style={{display:"flex",gap:8,marginBottom:24}}>
        {[["browse","🌐 Browse Projects"],["submit","📤 Submit Project"],["mine","📋 My Submissions"]].map(([v,l])=>(
          <button key={v} className={"ds-btn ds-btn-sm "+(tab===v?"ds-btn-primary":"ds-btn-ghost")} onClick={()=>setTab(v)}>{l}</button>
        ))}
      </div>

      {/* Browse published */}
      {tab==="browse" && (
        <div>
          <div className="ds-section-title" style={{marginBottom:8}}>Published Projects</div>
          <p style={{fontSize:13,color:"var(--slate)",marginBottom:20}}>Projects approved and published by the HOD.</p>
          {published.length===0 && <div className="ds-alert ds-alert-info">No projects published yet.</div>}
          <div style={{display:"grid",gridTemplateColumns:"repeat(auto-fill,minmax(300px,1fr))",gap:16}}>
            {published.map(p=>(
              <div key={p.id} className="ds-card" style={{padding:22}}>
                <div style={{fontFamily:"'Playfair Display',serif",fontSize:16,fontWeight:700,color:"var(--navy)",marginBottom:6}}>{p.title}</div>
                <div style={{fontSize:13,color:"var(--slate)",lineHeight:1.6,marginBottom:12,display:"-webkit-box",WebkitLineClamp:3,WebkitBoxOrient:"vertical",overflow:"hidden"}}>{p.description}</div>
                {p.team_members && <div style={{fontSize:12,color:"var(--slate)",marginBottom:8}}>👥 {p.team_members}</div>}
                <div style={{fontSize:12,color:"var(--slate-light)",marginBottom:12}}>
                  👤 {p.submitted_by_name} {p.submitted_by_roll && `(${p.submitted_by_roll})`} · 📅 {new Date(p.created_at).toLocaleDateString()}
                </div>
                <div style={{display:"flex",gap:8,flexWrap:"wrap"}}>
                  {p.file && <a href={p.file} target="_blank" rel="noreferrer" className="ds-btn ds-btn-gold ds-btn-sm">📎 Download</a>}
                  {p.link && <a href={p.link} target="_blank" rel="noreferrer" className="ds-btn ds-btn-ghost ds-btn-sm">🔗 Link</a>}
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Submit */}
      {tab==="submit" && (
        <div style={{maxWidth:620}}>
          <div className="ds-card ds-card-body">
            <div className="ds-card-title" style={{marginBottom:20}}>Submit Your Project</div>
            <form onSubmit={submit} className="ds-form">
              <div><label className="ds-label">Project Title *</label><input className="ds-input" value={form.title} onChange={e=>setForm({...form,title:e.target.value})} required placeholder="Enter project title"/></div>
              <div><label className="ds-label">Description *</label><textarea className="ds-textarea" rows={4} value={form.description} onChange={e=>setForm({...form,description:e.target.value})} required placeholder="Describe your project — objectives, tech stack, outcomes…"/></div>
              <div><label className="ds-label">Team Members</label><input className="ds-input" value={form.team_members} onChange={e=>setForm({...form,team_members:e.target.value})} placeholder="e.g. Riyaz, Karthika, Manasa (leave blank if solo)"/></div>
              <div><label className="ds-label">Link (optional)</label><input className="ds-input" type="url" value={form.link} onChange={e=>setForm({...form,link:e.target.value})} placeholder="https://github.com/..."/></div>
              <div><label className="ds-label">File (PDF/ZIP/DOC)</label><input className="ds-input" type="file" accept=".pdf,.zip,.doc,.docx,.ppt,.pptx" onChange={e=>setForm({...form,file:e.target.files[0]})} /></div>
              <button className="ds-btn ds-btn-gold" type="submit" disabled={submitting} style={{alignSelf:"flex-start"}}>
                {submitting?<><span className="ds-spinner"/>Submitting…</>:"📤 Submit Project"}
              </button>
            </form>
          </div>
        </div>
      )}

      {/* My submissions */}
      {tab==="mine" && (
        <div>
          <div className="ds-section-title" style={{marginBottom:8}}>My Submissions</div>
          {mine.length===0 && <div className="ds-alert ds-alert-info">You haven't submitted any projects yet.</div>}
          <div style={{display:"flex",flexDirection:"column",gap:14}}>
            {mine.map(p=>(
              <div key={p.id} style={{background:"white",border:"1px solid var(--border)",borderRadius:14,padding:20}}>
                <div style={{display:"flex",justifyContent:"space-between",alignItems:"flex-start",flexWrap:"wrap",gap:10}}>
                  <div style={{flex:1}}>
                    <div style={{fontFamily:"'Playfair Display',serif",fontSize:15,fontWeight:700,color:"var(--navy)",marginBottom:4}}>{p.title}</div>
                    <div style={{fontSize:13,color:"var(--slate)",lineHeight:1.6,marginBottom:8}}>{p.description}</div>
                    {p.team_members && <div style={{fontSize:12,color:"var(--slate)"}}>👥 {p.team_members}</div>}
                    {p.hod_notes && (
                      <div style={{marginTop:10,padding:"10px 14px",background:"var(--mist)",borderRadius:8,borderLeft:"3px solid var(--gold)"}}>
                        <div style={{fontSize:11,fontWeight:600,color:"var(--slate)",marginBottom:3,textTransform:"uppercase",letterSpacing:".06em"}}>HOD Notes</div>
                        <div style={{fontSize:13,color:"var(--navy)"}}>{p.hod_notes}</div>
                      </div>
                    )}
                  </div>
                  <div style={{display:"flex",flexDirection:"column",gap:6,alignItems:"flex-end"}}>
                    <span className={"ds-badge "+STATUS_BADGE[p.status]}>{STATUS_LABEL[p.status]}</span>
                    {p.is_published && <span className="ds-badge ds-badge-info">🌐 Published</span>}
                    <div style={{fontSize:11,color:"var(--slate-light)"}}>{new Date(p.created_at).toLocaleDateString()}</div>
                  </div>
                </div>
                {(p.file||p.link) && (
                  <div style={{display:"flex",gap:8,marginTop:12}}>
                    {p.file && <a href={p.file} target="_blank" rel="noreferrer" className="ds-btn ds-btn-ghost ds-btn-sm">📎 Download</a>}
                    {p.link && <a href={p.link} target="_blank" rel="noreferrer" className="ds-btn ds-btn-ghost ds-btn-sm">🔗 Link</a>}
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
