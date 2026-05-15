import { useState } from "react";
import { Link } from "react-router-dom";
import api from "../api/axios";

const css=`@import url('https://fonts.googleapis.com/css2?family=DM+Sans:wght@400;500;600&family=Playfair+Display:wght@700&display=swap');
*{box-sizing:border-box;margin:0;padding:0}
.fp{min-height:100vh;display:flex;align-items:center;justify-content:center;background:linear-gradient(135deg,#0a1628,#1a3560);padding:24px;font-family:'DM Sans',sans-serif}
.fp-card{background:#fff;border-radius:20px;padding:40px;width:100%;max-width:400px;box-shadow:0 24px 64px rgba(10,22,40,.25)}
.fp-icon{width:56px;height:56px;background:linear-gradient(135deg,#c9a84c,#e8c97a);border-radius:14px;display:flex;align-items:center;justify-content:center;font-size:24px;margin-bottom:20px}
.fp-title{font-family:'Playfair Display',serif;font-size:26px;color:#0a1628;margin-bottom:6px}
.fp-sub{font-size:14px;color:#64748b;margin-bottom:28px}
.fp-label{display:block;font-size:11px;font-weight:600;text-transform:uppercase;letter-spacing:.08em;color:#64748b;margin-bottom:6px}
.fp-input{width:100%;padding:12px 14px;border:1.5px solid rgba(10,22,40,.1);border-radius:10px;font-family:'DM Sans',sans-serif;font-size:14px;color:#0a1628;outline:none;transition:border-color .2s,box-shadow .2s;margin-bottom:16px}
.fp-input:focus{border-color:#c9a84c;box-shadow:0 0 0 3px rgba(201,168,76,.15)}
.fp-btn{width:100%;padding:13px;background:#0a1628;color:#fff;border:none;border-radius:10px;font-family:'DM Sans',sans-serif;font-size:14px;font-weight:600;cursor:pointer;transition:all .2s}
.fp-btn:hover:not(:disabled){transform:translateY(-1px);box-shadow:0 8px 24px rgba(10,22,40,.25)}
.fp-btn:disabled{opacity:.6;cursor:not-allowed}
.fp-ok{background:#f0fdf4;border:1px solid #86efac;color:#166534;padding:11px 14px;border-radius:8px;font-size:13px;margin-bottom:16px}
.fp-back{text-align:center;margin-top:20px;font-size:13px;color:#64748b}
.fp-back a{color:#c9a84c;text-decoration:none;font-weight:500}`;

export default function ForgotPassword() {
  const [email, setEmail]=useState(""); const [msg, setMsg]=useState(""); const [loading, setLoading]=useState(false); const [sent, setSent]=useState(false);
  const handle = async e => { e.preventDefault(); setLoading(true); try { await api.post("forgot-password/",{email,frontend_url:window.location.origin}); setSent(true); setMsg("Reset link sent! Check your inbox."); } catch { setMsg("Something went wrong."); } finally { setLoading(false); } };
  return (<><style>{css}</style><div className="fp"><div className="fp-card">
    <div className="fp-icon">📧</div>
    <div className="fp-title">Forgot Password</div>
    <div className="fp-sub">Enter your registered email and we'll send a reset link</div>
    {msg&&<div className="fp-ok">✓ {msg}</div>}
    {!sent?(<form onSubmit={handle}><label className="fp-label">Email Address</label><input className="fp-input" type="email" value={email} onChange={e=>setEmail(e.target.value)} required placeholder="your@email.com"/><button className="fp-btn" type="submit" disabled={loading}>{loading?"Sending…":"Send Reset Link →"}</button></form>):(<p style={{fontSize:13,color:"#475569"}}>Check your inbox and follow the reset link.</p>)}
    <div className="fp-back"><Link to="/login">← Back to Login</Link></div>
  </div></div></>);
}
