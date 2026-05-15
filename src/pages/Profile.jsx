import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { jwtDecode } from "jwt-decode";
import api from "../api/axios";
import DashboardLayout from "../components/dashboardlayout";
import "../design_system.css";

export default function Profile() {
  const [user, setUser]   = useState(null);
  const [form, setForm]   = useState({email:"",first_name:"",last_name:""});
  const [msg, setMsg]     = useState({text:"",type:""});
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();
  const role = jwtDecode(localStorage.getItem("access_token")||"")?.role||"student";

  useEffect(()=>{
    api.get("profile/").then(r=>{setUser(r.data);setForm({email:r.data.email||"",first_name:r.data.first_name||"",last_name:r.data.last_name||""});});
  },[]);

  const save = async e => {
    e.preventDefault(); setLoading(true);
    try { await api.patch("profile/",form); setMsg({text:"Profile updated successfully.",type:"success"}); }
    catch { setMsg({text:"Update failed.",type:"error"}); }
    finally { setLoading(false); }
  };

  const dashRoute = {hod:"/hod/dashboard",faculty:"/faculty/dashboard",student:"/student/dashboard"}[role]||"/login";
  const navItems = [{label:"← Dashboard",active:false,onClick:()=>navigate(dashRoute)},{label:"Profile",active:true,onClick:()=>{}}];

  return (
    <DashboardLayout title="My Profile" navItems={navItems}>
      {!user ? <div className="ds-skeleton" style={{height:300,borderRadius:18}}/> : (
        <div style={{maxWidth:560}}>
          {/* Avatar card */}
          <div style={{background:"linear-gradient(135deg,#0a1628,#1a3560)",borderRadius:20,padding:"32px",marginBottom:24,position:"relative",overflow:"hidden"}}>
            <div style={{position:"absolute",top:-40,right:-40,width:180,height:180,background:"radial-gradient(circle,rgba(201,168,76,.2) 0%,transparent 70%)"}}/>
            <div style={{position:"relative",zIndex:1,display:"flex",alignItems:"center",gap:20}}>
              <div style={{width:72,height:72,borderRadius:"50%",background:"linear-gradient(135deg,#c9a84c,#e8c97a)",display:"flex",alignItems:"center",justifyContent:"center",fontSize:28,fontWeight:700,color:"#0a1628",flexShrink:0,boxShadow:"0 4px 24px rgba(201,168,76,.3)"}}>
                {(user.first_name?.[0]||user.username?.[0]||"U").toUpperCase()}
              </div>
              <div>
                <div style={{fontFamily:"'Playfair Display',serif",fontSize:22,fontWeight:700,color:"#fff"}}>{user.first_name||user.username}</div>
                <div style={{fontSize:13,color:"rgba(255,255,255,.55)",textTransform:"capitalize",marginTop:2}}>{user.role} · @{user.username}</div>
              </div>
            </div>
          </div>

          {/* Student info */}
          {user.profile && (
            <div className="ds-card ds-card-body" style={{marginBottom:24}}>
              <div className="ds-card-title" style={{marginBottom:16}}>🎓 Academic Details</div>
              <div style={{display:"grid",gridTemplateColumns:"1fr 1fr",gap:12}}>
                {[["Roll Number",user.profile.roll_number],["Department",user.profile.department],["Year","Year "+user.profile.year],["Semester","Semester "+user.profile.semester]].map(([k,v])=>(
                  <div key={k} style={{padding:"10px 14px",background:"var(--mist)",borderRadius:10}}>
                    <div style={{fontSize:11,color:"var(--slate)",fontWeight:600,textTransform:"uppercase",letterSpacing:".06em",marginBottom:3}}>{k}</div>
                    <div style={{fontWeight:600,color:"var(--navy)"}}>{v}</div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Edit form */}
          <div className="ds-card ds-card-body">
            <div className="ds-card-title" style={{marginBottom:20}}>✏️ Edit Profile</div>
            {msg.text && <div className={"ds-alert ds-alert-"+msg.type} style={{marginBottom:16}}>{msg.text}</div>}
            <form onSubmit={save} className="ds-form">
              <div className="ds-form-row">
                <div><label className="ds-label">First Name</label><input className="ds-input" value={form.first_name} onChange={e=>setForm({...form,first_name:e.target.value})} placeholder="First name"/></div>
                <div><label className="ds-label">Last Name</label><input className="ds-input" value={form.last_name} onChange={e=>setForm({...form,last_name:e.target.value})} placeholder="Last name"/></div>
              </div>
              <div><label className="ds-label">Email Address</label><input className="ds-input" type="email" value={form.email} onChange={e=>setForm({...form,email:e.target.value})} placeholder="your@email.com"/></div>
              <button className="ds-btn ds-btn-primary" type="submit" disabled={loading} style={{alignSelf:"flex-start"}}>
                {loading?<><span className="ds-spinner"/>Saving…</>:"💾 Save Changes"}
              </button>
            </form>
          </div>
        </div>
      )}
    </DashboardLayout>
  );
}
