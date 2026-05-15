import { useState } from "react";
import { useParams, useNavigate } from "react-router-dom";
import api from "../api/axios";

const css=`@import url('https://fonts.googleapis.com/css2?family=DM+Sans:wght@400;500;600&family=Playfair+Display:wght@700&display=swap');
*{box-sizing:border-box;margin:0;padding:0}
.rp{min-height:100vh;display:flex;align-items:center;justify-content:center;background:linear-gradient(135deg,#0a1628,#1a3560);padding:24px;font-family:'DM Sans',sans-serif}
.rp-card{background:#fff;border-radius:20px;padding:40px;width:100%;max-width:400px;box-shadow:0 24px 64px rgba(10,22,40,.25)}
.rp-icon{width:56px;height:56px;background:linear-gradient(135deg,#c9a84c,#e8c97a);border-radius:14px;display:flex;align-items:center;justify-content:center;font-size:24px;margin-bottom:20px}
.rp-title{font-family:'Playfair Display',serif;font-size:26px;color:#0a1628;margin-bottom:6px}
.rp-sub{font-size:14px;color:#64748b;margin-bottom:28px}
.rp-label{display:block;font-size:11px;font-weight:600;text-transform:uppercase;letter-spacing:.08em;color:#64748b;margin-bottom:6px}
.rp-input{width:100%;padding:12px 14px;border:1.5px solid rgba(10,22,40,.1);border-radius:10px;font-family:'DM Sans',sans-serif;font-size:14px;color:#0a1628;outline:none;transition:border-color .2s;margin-bottom:16px}
.rp-input:focus{border-color:#c9a84c;box-shadow:0 0 0 3px rgba(201,168,76,.15)}
.rp-btn{width:100%;padding:13px;background:#0a1628;color:#fff;border:none;border-radius:10px;font-size:14px;font-weight:600;cursor:pointer;font-family:'DM Sans',sans-serif;transition:all .2s}
.rp-btn:hover:not(:disabled){transform:translateY(-1px);box-shadow:0 8px 24px rgba(10,22,40,.25)}
.rp-btn:disabled{opacity:.6;cursor:not-allowed}
.rp-err{background:#fef2f2;border:1px solid #fca5a5;color:#991b1b;padding:11px 14px;border-radius:8px;font-size:13px;margin-bottom:16px}
.rp-ok{background:#f0fdf4;border:1px solid #86efac;color:#166534;padding:11px 14px;border-radius:8px;font-size:13px;margin-bottom:16px}`;

export default function ResetPassword() {
  const {uid,token}=useParams(); const navigate=useNavigate();
  const [nw, setNw]=useState(""); const [con, setCon]=useState(""); const [err, setErr]=useState(""); const [ok, setOk]=useState(""); const [loading, setLoading]=useState(false); const [done, setDone]=useState(false);
  const handle = async e => { e.preventDefault(); setErr(""); if(nw!==con){setErr("Passwords do not match.");return;} if(nw.length<8){setErr("Min 8 characters.");return;} setLoading(true); try { await api.post("reset-password/",{uid,token,new_password:nw}); setDone(true); setOk("Password reset! Redirecting…"); setTimeout(()=>navigate("/login"),2000); } catch(e){ setErr(e.response?.data?.error||"Reset failed."); } finally{setLoading(false);} };
  return (<><style>{css}</style><div className="rp"><div className="rp-card">
    <div className="rp-icon">🔑</div>
    <div className="rp-title">Reset Password</div>
    <div className="rp-sub">Create a new secure password</div>
    {err&&<div className="rp-err">⚠ {err}</div>}
    {ok&&<div className="rp-ok">✓ {ok}</div>}
    {!done&&(<form onSubmit={handle}><label className="rp-label">New Password</label><input className="rp-input" type="password" value={nw} onChange={e=>setNw(e.target.value)} required placeholder="Min 8 characters"/><label className="rp-label">Confirm Password</label><input className="rp-input" type="password" value={con} onChange={e=>setCon(e.target.value)} required/><button className="rp-btn" type="submit" disabled={loading}>{loading?"Resetting…":"Reset Password →"}</button></form>)}
  </div></div></>);
}
