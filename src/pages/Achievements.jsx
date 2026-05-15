import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import api from "../api/axios";

const css = `
@import url('https://fonts.googleapis.com/css2?family=DM+Sans:wght@300;400;500;600&family=Playfair+Display:ital,wght@0,600;0,700;1,600&display=swap');
*{box-sizing:border-box;margin:0;padding:0}
body{font-family:'DM Sans',sans-serif}
@keyframes fadeUp{from{opacity:0;transform:translateY(20px)}to{opacity:1;transform:translateY(0)}}
@keyframes fadeIn{from{opacity:0}to{opacity:1}}

.ach-header{background:linear-gradient(160deg,#0a1628 0%,#1a2a4a 100%);padding:0 48px 60px;position:relative;overflow:hidden}
.ach-header::before{content:'';position:absolute;bottom:-80px;left:-80px;width:400px;height:400px;background:radial-gradient(circle,rgba(201,168,76,.08) 0%,transparent 70%)}
.ach-nav{display:flex;align-items:center;justify-content:space-between;padding:20px 0;margin-bottom:48px}
.ach-nav-brand{display:flex;align-items:center;gap:12px;cursor:pointer}
.ach-nav-logo{width:44px;height:44px;object-fit:contain}
.ach-nav-name{font-family:'Playfair Display',serif;font-size:18px;color:#fff;font-weight:700}
.ach-nav-links{display:flex;gap:8px}
.ach-nav-link{padding:8px 18px;border-radius:20px;font-size:13px;font-weight:500;cursor:pointer;transition:all .2s;border:none;font-family:'DM Sans',sans-serif;background:rgba(255,255,255,.08);color:rgba(255,255,255,.7)}
.ach-nav-link:hover{background:rgba(255,255,255,.15);color:#fff}
.ach-nav-link-active{background:rgba(201,168,76,.2);color:#e8c97a;border:1px solid rgba(201,168,76,.3)}
.ach-badge{display:inline-flex;align-items:center;gap:6px;background:rgba(201,168,76,.12);border:1px solid rgba(201,168,76,.25);color:#e8c97a;font-size:11px;font-weight:600;text-transform:uppercase;letter-spacing:.1em;padding:5px 14px;border-radius:20px;margin-bottom:14px;animation:fadeUp .6s both}
.ach-title{font-family:'Playfair Display',serif;font-size:clamp(32px,4vw,52px);font-weight:700;color:#fff;margin-bottom:12px;animation:fadeUp .6s .1s both}
.ach-sub{font-size:15px;color:rgba(255,255,255,.5);max-width:480px;line-height:1.7;animation:fadeUp .6s .2s both}

.ach-body{background:#f8f7f4;padding:60px 48px;min-height:60vh}
.ach-inner{max-width:1100px;margin:0 auto}

.ach-grid{display:grid;grid-template-columns:repeat(auto-fill,minmax(320px,1fr));gap:28px}

.ach-card{background:#fff;border-radius:20px;overflow:hidden;box-shadow:0 2px 12px rgba(10,22,40,.06);transition:all .3s;animation:fadeUp .5s both;cursor:default;border:1px solid rgba(10,22,40,.06)}
.ach-card:hover{transform:translateY(-6px);box-shadow:0 20px 48px rgba(10,22,40,.12);border-color:rgba(201,168,76,.2)}

.ach-media{position:relative;aspect-ratio:16/10;overflow:hidden;background:#f1f5f9}
.ach-media img,.ach-media video{width:100%;height:100%;object-fit:cover;transition:transform .4s}
.ach-card:hover .ach-media img,.ach-card:hover .ach-media video{transform:scale(1.05)}

.ach-trophy{position:absolute;top:14px;left:14px;background:linear-gradient(135deg,#c9a84c,#e8c97a);color:#0a1628;font-size:11px;font-weight:700;padding:5px 12px;border-radius:12px;text-transform:uppercase;letter-spacing:.06em;display:flex;align-items:center;gap:5px}

.ach-body-inner{padding:22px 24px 24px}
.ach-caption{font-family:'Playfair Display',serif;font-size:18px;font-weight:700;color:#0a1628;margin-bottom:8px;line-height:1.3}
.ach-desc{font-size:13px;color:#64748b;line-height:1.7;margin-bottom:14px}
.ach-meta{display:flex;align-items:center;justify-content:space-between}
.ach-date{font-size:11px;color:#94a3b8}
.ach-featured{font-size:11px;color:#c9a84c;font-weight:600}

.ach-empty{text-align:center;padding:80px 20px;color:#94a3b8}
.ach-empty-icon{font-size:56px;margin-bottom:16px;display:block}

@media(max-width:600px){.ach-header{padding:0 20px 40px}.ach-body{padding:40px 20px}.ach-nav-links .ach-nav-link:not(:last-child){display:none}}
`;

export default function Achievements() {
  const [items, setItems]     = useState([]);
  const [loading, setLoading] = useState(true);
  const navigate = useNavigate();

  useEffect(() => {
    api.get("media/?category=achievement")
      .then(r => setItems(r.data))
      .catch(() => {})
      .finally(() => setLoading(false));
  }, []);

  return (
    <>
      <style>{css}</style>

      <div className="ach-header">
        <nav className="ach-nav">
          <div className="ach-nav-brand" onClick={() => navigate("/")}>
            <img src="/college-logo.png" alt="KITSW" className="ach-nav-logo"/>
            <span className="ach-nav-name">KITSW</span>
          </div>
          <div className="ach-nav-links">
            <span className="ach-nav-link" onClick={() => navigate("/")}>Home</span>
            <span className="ach-nav-link" onClick={() => navigate("/gallery")}>Gallery</span>
            <span className="ach-nav-link ach-nav-link-active">Achievements</span>
            <span className="ach-nav-link" onClick={() => navigate("/login")} style={{background:"linear-gradient(135deg,#c9a84c,#e8c97a)",color:"#0a1628",fontWeight:700}}>Portal</span>
          </div>
        </nav>
        <div className="ach-badge">🏆 Hall of Fame</div>
        <h1 className="ach-title">Our Achievements</h1>
        <p className="ach-sub">Celebrating the milestones, accolades, and proud moments that define the KITSW legacy.</p>
      </div>

      <div className="ach-body">
        <div className="ach-inner">
          {loading && (
            <div style={{display:"grid",gridTemplateColumns:"repeat(3,1fr)",gap:28}}>
              {[1,2,3].map(i=>(
                <div key={i} style={{height:320,background:"linear-gradient(90deg,#e2e8f0 25%,#f1f5f9 50%,#e2e8f0 75%)",backgroundSize:"200% 100%",borderRadius:20}}/>
              ))}
            </div>
          )}

          {!loading && items.length === 0 && (
            <div className="ach-empty">
              <span className="ach-empty-icon">🏆</span>
              <div style={{fontFamily:"'Playfair Display',serif",fontSize:24,color:"#0a1628",marginBottom:8}}>Achievements coming soon</div>
              <div style={{fontSize:14}}>Our milestones and accolades will be showcased here.</div>
            </div>
          )}

          <div className="ach-grid">
            {items.map((item, i) => (
              <div key={item.id} className="ach-card" style={{animationDelay: i*0.08+"s"}}>
                <div className="ach-media">
                  {item.media_type === "video"
                    ? <video src={item.file} muted playsInline/>
                    : <img src={item.file} alt={item.caption} loading="lazy"/>
                  }
                  <div className="ach-trophy">🏆 Achievement</div>
                </div>
                <div className="ach-body-inner">
                  <div className="ach-caption">{item.caption || "Achievement"}</div>
                  {item.description && <div className="ach-desc">{item.description}</div>}
                  <div className="ach-meta">
                    <span className="ach-date">{new Date(item.created_at).toLocaleDateString("en-IN",{year:"numeric",month:"long",day:"numeric"})}</span>
                    {item.is_featured && <span className="ach-featured">★ Featured</span>}
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </>
  );
}
