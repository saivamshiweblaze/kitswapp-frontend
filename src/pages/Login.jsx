import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { jwtDecode } from "jwt-decode";
import api from "../api/axios";

const css = `
@import url('https://fonts.googleapis.com/css2?family=DM+Sans:wght@300;400;500;600&family=Playfair+Display:wght@600;700&display=swap');
*{box-sizing:border-box;margin:0;padding:0}
.lp{min-height:100vh;display:flex;font-family:'DM Sans',sans-serif;background:#f8f7f4}
.lp-l{width:52%;background:#0a1628;position:relative;overflow:hidden;display:flex;flex-direction:column;justify-content:space-between;padding:48px 56px}
.lp-l::before{content:'';position:absolute;top:-80px;left:-80px;width:400px;height:400px;background:radial-gradient(circle,rgba(201,168,76,.15) 0%,transparent 70%);animation:pulse 6s ease-in-out infinite}
.lp-l::after{content:'';position:absolute;bottom:-100px;right:-100px;width:500px;height:500px;background:radial-gradient(circle,rgba(26,53,96,.8) 0%,transparent 70%)}
@keyframes pulse{0%,100%{transform:scale(1)}50%{transform:scale(1.1)}}
@keyframes fadeUp{from{opacity:0;transform:translateY(20px)}to{opacity:1;transform:translateY(0)}}
@keyframes spin{to{transform:rotate(360deg)}}
.lp-brand{position:relative;z-index:1;display:flex;align-items:center;gap:12px;animation:fadeUp .6s both}
.lp-brand-icon{width:44px;height:44px;background:linear-gradient(135deg,#c9a84c,#e8c97a);border-radius:12px;display:flex;align-items:center;justify-content:center;font-size:22px;box-shadow:0 4px 24px rgba(201,168,76,.3)}
.lp-brand-name{font-family:'Playfair Display',serif;font-size:26px;color:#fff;font-weight:700}
.lp-hero{position:relative;z-index:1;flex:1;display:flex;flex-direction:column;justify-content:center;gap:16px}
.lp-badge{display:inline-flex;align-items:center;gap:6px;background:rgba(201,168,76,.15);border:1px solid rgba(201,168,76,.3);color:#e8c97a;font-size:11px;font-weight:600;text-transform:uppercase;letter-spacing:.1em;padding:5px 12px;border-radius:20px;width:fit-content;animation:fadeUp .6s .1s both}
.lp-hero h1{font-family:'Playfair Display',serif;font-size:42px;line-height:1.15;color:#fff;font-weight:700;animation:fadeUp .6s .2s both}
.lp-hero h1 span{color:#c9a84c}
.lp-hero p{font-size:15px;color:rgba(255,255,255,.55);line-height:1.7;max-width:380px;animation:fadeUp .6s .3s both}
.lp-feats{position:relative;z-index:1;display:flex;flex-direction:column;gap:10px;animation:fadeUp .6s .4s both}
.lp-feat{display:flex;align-items:center;gap:12px;background:rgba(255,255,255,.04);border:1px solid rgba(255,255,255,.07);border-radius:10px;padding:12px 16px;transition:background .2s}
.lp-feat:hover{background:rgba(255,255,255,.08)}
.lp-feat-icon{width:32px;height:32px;border-radius:8px;background:rgba(201,168,76,.1);display:flex;align-items:center;justify-content:center;font-size:16px;flex-shrink:0}
.lp-feat-txt{font-size:13px;color:rgba(255,255,255,.7)}
.lp-r{flex:1;display:flex;align-items:center;justify-content:center;padding:48px 56px;background:#f8f7f4}
.lp-card{width:100%;max-width:400px;animation:fadeUp .7s .2s both}
.lp-title{font-family:'Playfair Display',serif;font-size:32px;font-weight:700;color:#0a1628;margin-bottom:6px}
.lp-sub{font-size:14px;color:#64748b;margin-bottom:36px}
.lp-field{margin-bottom:18px}
.lp-field label{display:block;font-size:11px;font-weight:600;text-transform:uppercase;letter-spacing:.08em;color:#64748b;margin-bottom:7px}
.lp-iw{position:relative}
.lp-ii{position:absolute;left:14px;top:50%;transform:translateY(-50%);font-size:16px;color:#94a3b8}
.lp-input{width:100%;padding:13px 14px 13px 42px;border:1.5px solid rgba(10,22,40,.1);border-radius:10px;font-family:'DM Sans',sans-serif;font-size:14px;color:#0a1628;background:#fff;outline:none;transition:border-color .2s,box-shadow .2s}
.lp-input:focus{border-color:#c9a84c;box-shadow:0 0 0 3px rgba(201,168,76,.15)}
.lp-forgot{text-align:right;margin-top:-10px;margin-bottom:18px}
.lp-forgot a{font-size:12px;color:#c9a84c;text-decoration:none;font-weight:500}
.lp-btn{width:100%;padding:14px;background:#0a1628;color:#fff;border:none;border-radius:10px;font-family:'DM Sans',sans-serif;font-size:14px;font-weight:600;cursor:pointer;margin-top:8px;display:flex;align-items:center;justify-content:center;gap:8px;transition:all .2s}
.lp-btn:hover:not(:disabled){transform:translateY(-1px);box-shadow:0 8px 24px rgba(10,22,40,.25)}
.lp-btn:disabled{opacity:.6;cursor:not-allowed}
.lp-spin{width:16px;height:16px;border:2px solid rgba(255,255,255,.3);border-top-color:#fff;border-radius:50%;animation:spin .7s linear infinite}
.lp-err{background:#fef2f2;border:1px solid #fca5a5;color:#991b1b;padding:11px 14px;border-radius:8px;font-size:13px;margin-bottom:18px;animation:fadeUp .3s both}
.lp-div{text-align:center;font-size:12px;color:#94a3b8;margin:24px 0;position:relative}
.lp-div::before,.lp-div::after{content:'';position:absolute;top:50%;width:42%;height:1px;background:rgba(10,22,40,.08)}
.lp-div::before{left:0}.lp-div::after{right:0}
.lp-roles{display:flex;gap:8px;flex-wrap:wrap;justify-content:center}
.lp-role{padding:6px 14px;border-radius:20px;font-size:12px;font-weight:500;background:rgba(10,22,40,.04);border:1px solid rgba(10,22,40,.08);color:#64748b}
.lp-footer{text-align:center;margin-top:32px;font-size:12px;color:#94a3b8}
@media(max-width:768px){.lp{flex-direction:column}.lp-l{width:100%;padding:32px 28px;min-height:260px}.lp-r{padding:32px 24px}.lp-feats{display:none}.lp-hero h1{font-size:28px}}
`;

export default function Login() {
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError]       = useState("");
  const [loading, setLoading]   = useState(false);
  const navigate = useNavigate();

  const handleLogin = async (e) => {
    e.preventDefault(); setError(""); setLoading(true);
    try {
      const res = await api.post("login/", { username, password });
      const { access, refresh, must_change_password } = res.data;
      localStorage.setItem("access_token", access);
      localStorage.setItem("refresh_token", refresh);
      if (must_change_password) { navigate("/change-password"); return; }
      const { role } = jwtDecode(access);
      const routes = { hod:"/hod/dashboard", faculty:"/faculty/dashboard", student:"/student/dashboard", exam_branch:"/exam/dashboard" };
      navigate(routes[role?.toLowerCase()] || "/login");
    } catch (err) {
      setError(err.response?.data?.detail || err.response?.data?.non_field_errors?.[0] || "Invalid credentials.");
    } finally { setLoading(false); }
  };

  return (
    <>
      <style>{css}</style>
      <div className="lp">
        <div className="lp-l">
          <div className="lp-brand">
            <div className="lp-brand-icon">🎓</div>
            <span className="lp-brand-name">KITS</span>
          </div>
          <div className="lp-hero">
            <div className="lp-badge">✦ Academic Portal</div>
            <h1>Kakatiya Institute of <span>Technology</span> & Science</h1>
            <p>A unified platform for students, faculty, and department leadership to manage academics seamlessly.</p>
          </div>
          <div className="lp-feats">
            {[["📊","Real-time attendance & marks"],["📚","Study materials hub"],["🗓️","Dynamic timetable"]].map(([i,t]) => (
              <div className="lp-feat" key={t}><div className="lp-feat-icon">{i}</div><div className="lp-feat-txt">{t}</div></div>
            ))}
          </div>
        </div>
        <div className="lp-r">
          <div className="lp-card">
            <div className="lp-title">Welcome back</div>
            <div className="lp-sub">Sign in to your portal account</div>
            {error && <div className="lp-err">⚠ {error}</div>}
            <form onSubmit={handleLogin}>
              <div className="lp-field">
                <label>Username</label>
                <div className="lp-iw"><span className="lp-ii">👤</span>
                  <input className="lp-input" type="text" placeholder="Your username"
                    value={username} onChange={e=>setUsername(e.target.value)} required autoComplete="username"/>
                </div>
              </div>
              <div className="lp-field">
                <label>Password</label>
                <div className="lp-iw"><span className="lp-ii">🔒</span>
                  <input className="lp-input" type="password" placeholder="Your password"
                    value={password} onChange={e=>setPassword(e.target.value)} required autoComplete="current-password"/>
                </div>
              </div>
              <div className="lp-forgot"><Link to="/forgot-password">Forgot password?</Link></div>
              <button className="lp-btn" type="submit" disabled={loading}>
                {loading ? <><span className="lp-spin"/>Signing in…</> : "Sign In →"}
              </button>
            </form>
            <div className="lp-div">Portal access for</div>
            <div className="lp-roles">
              {["🎓 Students","👨‍🏫 Faculty","🏛️ HOD"].map(r=><span className="lp-role" key={r}>{r}</span>)}
            </div>
            <div className="lp-footer">© {new Date().getFullYear()} KITS · Warangal, Telangana</div>
          </div>
        </div>
      </div>
    </>
  );
}
