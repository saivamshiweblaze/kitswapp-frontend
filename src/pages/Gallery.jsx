import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import api from "../api/axios";

const css = `
@import url('https://fonts.googleapis.com/css2?family=DM+Sans:wght@300;400;500;600&family=Playfair+Display:wght@600;700&display=swap');
*{box-sizing:border-box;margin:0;padding:0}
body{font-family:'DM Sans',sans-serif;background:#0a1628}
@keyframes fadeUp{from{opacity:0;transform:translateY(20px)}to{opacity:1;transform:translateY(0)}}
@keyframes fadeIn{from{opacity:0}to{opacity:1}}

.g-header{background:linear-gradient(180deg,#0a1628 0%,#112240 100%);padding:0 48px 60px;position:relative;overflow:hidden}
.g-header::before{content:'';position:absolute;top:-100px;right:-100px;width:400px;height:400px;background:radial-gradient(circle,rgba(201,168,76,.08) 0%,transparent 70%)}
.g-nav{display:flex;align-items:center;justify-content:space-between;padding:20px 0;margin-bottom:48px}
.g-nav-brand{display:flex;align-items:center;gap:12px;cursor:pointer}
.g-nav-logo{width:44px;height:44px;object-fit:contain}
.g-nav-name{font-family:'Playfair Display',serif;font-size:18px;color:#fff;font-weight:700}
.g-nav-links{display:flex;gap:8px}
.g-nav-link{padding:8px 18px;border-radius:20px;font-size:13px;font-weight:500;cursor:pointer;transition:all .2s;border:none;font-family:'DM Sans',sans-serif;background:rgba(255,255,255,.08);color:rgba(255,255,255,.7)}
.g-nav-link:hover{background:rgba(255,255,255,.15);color:#fff}
.g-nav-link-active{background:rgba(201,168,76,.2);color:#e8c97a;border:1px solid rgba(201,168,76,.3)}
.g-hero-badge{display:inline-flex;align-items:center;gap:6px;background:rgba(201,168,76,.12);border:1px solid rgba(201,168,76,.25);color:#e8c97a;font-size:11px;font-weight:600;text-transform:uppercase;letter-spacing:.1em;padding:5px 14px;border-radius:20px;margin-bottom:14px;animation:fadeUp .6s both}
.g-title{font-family:'Playfair Display',serif;font-size:clamp(32px,4vw,52px);font-weight:700;color:#fff;margin-bottom:12px;animation:fadeUp .6s .1s both}
.g-sub{font-size:15px;color:rgba(255,255,255,.5);max-width:480px;line-height:1.7;animation:fadeUp .6s .2s both}

.g-body{background:#f8f7f4;padding:60px 48px}
.g-inner{max-width:1200px;margin:0 auto}

.g-grid{columns:3;column-gap:20px}
@media(max-width:900px){.g-grid{columns:2}}
@media(max-width:560px){.g-grid{columns:1}}

.g-item{break-inside:avoid;margin-bottom:20px;border-radius:16px;overflow:hidden;position:relative;cursor:pointer;animation:fadeUp .5s both}
.g-item:hover .g-overlay{opacity:1}
.g-item:hover img{transform:scale(1.04)}
.g-item:hover video{transform:scale(1.04)}

.g-item img,.g-item video{width:100%;display:block;transition:transform .4s ease;object-fit:cover;border-radius:16px}

.g-overlay{position:absolute;inset:0;background:linear-gradient(to top,rgba(10,22,40,.85) 0%,transparent 60%);opacity:0;transition:opacity .3s;border-radius:16px;display:flex;flex-direction:column;justify-content:flex-end;padding:20px}
.g-overlay-caption{font-size:14px;font-weight:500;color:#fff;line-height:1.4}
.g-overlay-date{font-size:11px;color:rgba(255,255,255,.5);margin-top:4px}

.g-featured-badge{position:absolute;top:12px;right:12px;background:linear-gradient(135deg,#c9a84c,#e8c97a);color:#0a1628;font-size:10px;font-weight:700;padding:4px 10px;border-radius:12px;text-transform:uppercase;letter-spacing:.06em}

.g-video-badge{position:absolute;top:12px;left:12px;background:rgba(10,22,40,.8);color:#fff;font-size:11px;font-weight:600;padding:4px 10px;border-radius:12px;backdrop-filter:blur(4px)}

.g-empty{text-align:center;padding:80px 20px;color:#94a3b8}
.g-empty-icon{font-size:48px;margin-bottom:16px;display:block}

/* Lightbox */
.lb{position:fixed;inset:0;background:rgba(5,10,20,.95);z-index:1000;display:flex;align-items:center;justify-content:center;padding:20px;animation:fadeIn .2s both}
.lb-close{position:fixed;top:20px;right:24px;width:40px;height:40px;background:rgba(255,255,255,.1);border-radius:50%;border:none;color:#fff;font-size:20px;cursor:pointer;display:flex;align-items:center;justify-content:center;transition:background .2s}
.lb-close:hover{background:rgba(255,255,255,.2)}
.lb-content{max-width:90vw;max-height:85vh;display:flex;flex-direction:column;align-items:center;gap:16px}
.lb-content img,.lb-content video{max-width:100%;max-height:75vh;border-radius:12px;object-fit:contain}
.lb-caption{color:rgba(255,255,255,.8);font-size:15px;text-align:center;max-width:600px;line-height:1.6}
`;

export default function Gallery() {
  const [items, setItems]       = useState([]);
  const [loading, setLoading]   = useState(true);
  const [lightbox, setLightbox] = useState(null);
  const navigate = useNavigate();

  useEffect(() => {
    api.get("media/?category=gallery")
      .then(r => setItems(r.data))
      .catch(() => {})
      .finally(() => setLoading(false));
  }, []);

  return (
    <>
      <style>{css}</style>

      <div className="g-header">
        <nav className="g-nav">
          <div className="g-nav-brand" onClick={() => navigate("/")}>
            <img src="/college-logo.png" alt="KITSW" className="g-nav-logo" />
            <span className="g-nav-name">KITSW</span>
          </div>
          <div className="g-nav-links">
            <span className="g-nav-link" onClick={() => navigate("/")}>Home</span>
            <span className="g-nav-link g-nav-link-active">Gallery</span>
            <span className="g-nav-link" onClick={() => navigate("/achievements")}>Achievements</span>
            <span className="g-nav-link" onClick={() => navigate("/login")} style={{background:"linear-gradient(135deg,#c9a84c,#e8c97a)",color:"#0a1628",fontWeight:700}}>Portal</span>
          </div>
        </nav>
        <div className="g-hero-badge">🖼 Campus Gallery</div>
        <h1 className="g-title">Life at KITSW</h1>
        <p className="g-sub">A glimpse into our vibrant campus — events, infrastructure, and moments that define our community.</p>
      </div>

      <div className="g-body">
        <div className="g-inner">
          {loading && (
            <div style={{display:"grid",gridTemplateColumns:"repeat(3,1fr)",gap:20}}>
              {[1,2,3,4,5,6].map(i=>(
                <div key={i} style={{height:240,background:"linear-gradient(90deg,#e2e8f0 25%,#f1f5f9 50%,#e2e8f0 75%)",backgroundSize:"200% 100%",animation:"shimmer 1.5s infinite",borderRadius:16}}/>
              ))}
            </div>
          )}

          {!loading && items.length === 0 && (
            <div className="g-empty">
              <span className="g-empty-icon">🖼️</span>
              <div style={{fontFamily:"'Playfair Display',serif",fontSize:22,color:"#0a1628",marginBottom:8}}>Gallery coming soon</div>
              <div style={{fontSize:14}}>Photos and videos will appear here once uploaded by the administration.</div>
            </div>
          )}

          <div className="g-grid">
            {items.map((item, i) => (
              <div key={item.id} className="g-item" style={{animationDelay: i*0.05+"s"}} onClick={() => setLightbox(item)}>
                {item.media_type === "video"
                  ? <video src={item.file} muted playsInline style={{width:"100%",borderRadius:16}}/>
                  : <img src={item.file} alt={item.caption} loading="lazy"/>
                }
                {item.media_type === "video" && <div className="g-video-badge">▶ Video</div>}
                {item.is_featured && <div className="g-featured-badge">★ Featured</div>}
                <div className="g-overlay">
                  {item.caption && <div className="g-overlay-caption">{item.caption}</div>}
                  <div className="g-overlay-date">{new Date(item.created_at).toLocaleDateString("en-IN",{year:"numeric",month:"long",day:"numeric"})}</div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Lightbox */}
      {lightbox && (
        <div className="lb" onClick={() => setLightbox(null)}>
          <button className="lb-close" onClick={() => setLightbox(null)}>✕</button>
          <div className="lb-content" onClick={e => e.stopPropagation()}>
            {lightbox.media_type === "video"
              ? <video src={lightbox.file} controls autoPlay style={{maxWidth:"90vw",maxHeight:"70vh",borderRadius:12}}/>
              : <img src={lightbox.file} alt={lightbox.caption}/>
            }
            {lightbox.caption && <div className="lb-caption">{lightbox.caption}</div>}
            {lightbox.description && <div className="lb-caption" style={{fontSize:13,opacity:.7}}>{lightbox.description}</div>}
          </div>
        </div>
      )}
    </>
  );
}
