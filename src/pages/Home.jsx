import { useNavigate } from "react-router-dom";

const css = `
@import url('https://fonts.googleapis.com/css2?family=DM+Sans:wght@300;400;500;600&family=Playfair+Display:ital,wght@0,600;0,700;1,600&display=swap');
*{box-sizing:border-box;margin:0;padding:0}
body{font-family:'DM Sans',sans-serif}
@keyframes fadeUp{from{opacity:0;transform:translateY(28px)}to{opacity:1;transform:translateY(0)}}
@keyframes fadeIn{from{opacity:0}to{opacity:1}}
@keyframes shimmer{0%{background-position:-200% 0}100%{background-position:200% 0}}

/* ── HERO ── */
.hero{position:relative;height:100vh;min-height:600px;overflow:hidden;display:flex;flex-direction:column}
.hero-bg{position:absolute;inset:0;background-image:url('/college-bg.png');background-size:cover;background-position:center;z-index:0}
.hero-overlay{position:absolute;inset:0;background:linear-gradient(to bottom,rgba(5,12,28,.55) 0%,rgba(5,12,28,.4) 40%,rgba(5,12,28,.75) 100%);z-index:1}

/* ── NAVBAR ── */
.nav{position:relative;z-index:10;display:flex;align-items:center;justify-content:space-between;padding:20px 48px;animation:fadeIn .6s both}
.nav-brand{display:flex;align-items:center;gap:14px;text-decoration:none}
.nav-logo{width:80px;height:80px;object-fit:contain;filter:drop-shadow(0 2px 8px rgba(0,0,0,.4))}
.nav-name{display:flex;flex-direction:column}
.nav-name-main{font-family:'Playfair Display',serif;font-size:22px;font-weight:700;color:#fff;line-height:1.1}
.nav-name-sub{font-size:10px;color:rgba(255,255,255,.6);text-transform:uppercase;letter-spacing:.12em}
.nav-links{display:flex;align-items:center;gap:8px}
.nav-link{padding:9px 20px;border-radius:24px;font-size:13px;font-weight:500;cursor:pointer;transition:all .2s;text-decoration:none;border:none;font-family:'DM Sans',sans-serif}
.nav-link-ghost{background:rgba(255,255,255,.1);backdrop-filter:blur(8px);color:rgba(255,255,255,.85);border:1px solid rgba(255,255,255,.15)}
.nav-link-ghost:hover{background:rgba(255,255,255,.2);color:#fff}
.nav-link-primary{background:linear-gradient(135deg,#c9a84c,#e8c97a);color:#0a1628;font-weight:700;box-shadow:0 4px 20px rgba(201,168,76,.35)}
.nav-link-primary:hover{transform:translateY(-1px);box-shadow:0 8px 28px rgba(201,168,76,.45)}

/* ── HERO CONTENT ── */
.hero-body{position:relative;z-index:5;flex:1;display:flex;flex-direction:column;align-items:center;justify-content:center;text-align:center;padding:0 24px;gap:20px}
.hero-badge{display:inline-flex;align-items:center;gap:8px;background:rgba(201,168,76,.15);border:1px solid rgba(201,168,76,.35);color:#e8c97a;font-size:12px;font-weight:600;text-transform:uppercase;letter-spacing:.12em;padding:7px 18px;border-radius:24px;animation:fadeUp .6s .1s both}
.hero-title{font-family:'Playfair Display',serif;font-size:clamp(32px,5vw,64px);font-weight:700;color:#fff;line-height:1.1;max-width:800px;text-shadow:0 2px 20px rgba(0,0,0,.3);animation:fadeUp .6s .2s both}
.hero-title span{color:#c9a84c;font-style:italic}
.hero-sub{font-size:clamp(14px,1.5vw,18px);color:rgba(255,255,255,.7);max-width:560px;line-height:1.8;animation:fadeUp .6s .3s both}
.hero-actions{display:flex;gap:14px;flex-wrap:wrap;justify-content:center;animation:fadeUp .6s .4s both}
.hero-btn{padding:14px 32px;border-radius:30px;font-size:14px;font-weight:600;cursor:pointer;transition:all .25s;border:none;font-family:'DM Sans',sans-serif}
.hero-btn-gold{background:linear-gradient(135deg,#c9a84c,#e8c97a);color:#0a1628;box-shadow:0 4px 24px rgba(201,168,76,.4)}
.hero-btn-gold:hover{transform:translateY(-2px);box-shadow:0 10px 32px rgba(201,168,76,.5)}
.hero-btn-outline{background:rgba(255,255,255,.1);backdrop-filter:blur(8px);color:#fff;border:1.5px solid rgba(255,255,255,.3)}
.hero-btn-outline:hover{background:rgba(255,255,255,.2)}
.hero-stats{display:flex;gap:40px;flex-wrap:wrap;justify-content:center;animation:fadeUp .6s .5s both}
.hero-stat{text-align:center}
.hero-stat-num{font-family:'Playfair Display',serif;font-size:32px;font-weight:700;color:#c9a84c;line-height:1}
.hero-stat-lbl{font-size:12px;color:rgba(255,255,255,.55);text-transform:uppercase;letter-spacing:.08em;margin-top:4px}
.hero-divider{width:1px;height:40px;background:rgba(255,255,255,.15);align-self:center}
.hero-scroll{position:relative;z-index:5;display:flex;justify-content:center;padding-bottom:28px;animation:fadeIn 1s 1s both}
.hero-scroll-dot{width:26px;height:40px;border:2px solid rgba(255,255,255,.3);border-radius:13px;display:flex;justify-content:center;padding-top:6px;cursor:pointer}
.hero-scroll-dot::before{content:'';width:4px;height:8px;background:rgba(255,255,255,.6);border-radius:2px;animation:scrollDot 1.8s infinite}
@keyframes scrollDot{0%,100%{transform:translateY(0);opacity:1}50%{transform:translateY(8px);opacity:.3}}

/* ── SECTIONS ── */
.section{padding:80px 48px;background:#f8f7f4}
.section-dark{background:#0a1628;color:#fff}
.section-inner{max-width:1200px;margin:0 auto}
.section-badge{display:inline-flex;align-items:center;gap:6px;font-size:11px;font-weight:700;text-transform:uppercase;letter-spacing:.12em;padding:5px 14px;border-radius:20px;margin-bottom:12px}
.section-badge-gold{background:rgba(201,168,76,.1);color:#8a6a1a;border:1px solid rgba(201,168,76,.25)}
.section-badge-white{background:rgba(255,255,255,.08);color:rgba(255,255,255,.6);border:1px solid rgba(255,255,255,.12)}
.section-title{font-family:'Playfair Display',serif;font-size:clamp(28px,3vw,42px);font-weight:700;margin-bottom:12px;line-height:1.15}
.section-sub{font-size:15px;opacity:.6;max-width:520px;line-height:1.7;margin-bottom:48px}

/* Quick links */
.quick-grid{display:grid;grid-template-columns:repeat(3,1fr);gap:20px}
@media(max-width:768px){.quick-grid{grid-template-columns:1fr}}
.quick-card{background:#fff;border:1px solid rgba(10,22,40,.08);border-radius:16px;padding:28px;cursor:pointer;transition:all .25s;text-decoration:none;display:block;position:relative;overflow:hidden}
.quick-card::before{content:'';position:absolute;inset:0;background:linear-gradient(135deg,rgba(201,168,76,.04),transparent);opacity:0;transition:opacity .2s}
.quick-card:hover::before{opacity:1}
.quick-card:hover{transform:translateY(-4px);box-shadow:0 16px 48px rgba(10,22,40,.1);border-color:rgba(201,168,76,.3)}
.quick-icon{font-size:32px;margin-bottom:14px}
.quick-title{font-family:'Playfair Display',serif;font-size:19px;font-weight:700;color:#0a1628;margin-bottom:6px}
.quick-desc{font-size:13px;color:#64748b;line-height:1.6}
.quick-arrow{display:inline-flex;align-items:center;gap:6px;margin-top:14px;font-size:12px;font-weight:600;color:#c9a84c}

/* Footer */
.footer{background:#070e1c;color:rgba(255,255,255,.55);padding:40px 48px;text-align:center;font-size:13px}
.footer-logo{display:flex;align-items:center;justify-content:center;gap:10px;margin-bottom:16px}
.footer-logo img{width:36px;opacity:.8}
.footer-name{font-family:'Playfair Display',serif;font-size:16px;color:rgba(255,255,255,.8)}
.footer-links{display:flex;justify-content:center;gap:24px;margin:16px 0;flex-wrap:wrap}
.footer-link{color:rgba(255,255,255,.4);text-decoration:none;font-size:12px;transition:color .2s;cursor:pointer}
.footer-link:hover{color:#c9a84c}
.footer-copy{font-size:11px;opacity:.4;margin-top:8px}
@media(max-width:600px){.nav{padding:16px 20px}.section{padding:60px 20px}.nav-name-main{font-size:14px}}
`;

export default function Home() {
  const navigate = useNavigate();

  const quickLinks = [
    { icon:"🎓", title:"Student Portal", desc:"View attendance, marks, timetable, and study materials all in one place.", href:"/login", label:"Student Login →" },
    { icon:"👨‍🏫", title:"Faculty Portal", desc:"Manage attendance, upload materials, enter marks for your assigned courses.", href:"/login", label:"Faculty Login →" },
    { icon:"🏛️", title:"Gallery", desc:"Explore campus photos, events, and the vibrant life at KITSW.", href:"/gallery", label:"View Gallery →" },
  ];

  return (
    <>
      <style>{css}</style>

      {/* HERO */}
      <section className="hero">
        <div className="hero-bg" />
        <div className="hero-overlay" />

        {/* Navbar */}
        <nav className="nav">
          <a className="nav-brand" href="/">
            <img src="/college-logo.png" alt="KITSW" className="nav-logo" />
            <div className="nav-name">
              <div className="nav-name-main">Kakatiya Institute</div>
              <div className="nav-name-sub">of Technology & Science</div>
            </div>
          </a>
          <div className="nav-links">
            <span className="nav-link nav-link-ghost" onClick={() => navigate("/gallery")}>🖼 Gallery</span>
            <span className="nav-link nav-link-ghost" onClick={() => navigate("/achievements")}>🏆 Achievements</span>
            <span className="nav-link nav-link-primary" onClick={() => navigate("/login")}>Portal →</span>
          </div>
        </nav>

        {/* Hero content */}
        <div className="hero-body">
          <div className="hero-badge">✦ Est. 1980 · Warangal, Telangana</div>
          <h1 className="hero-title">
            Kakatiya Institute of<br /><span>Technology & Science</span>
          </h1>
          <p className="hero-sub">
            Shaping engineers and innovators since 1980. A legacy of academic excellence, research, and holistic development.
          </p>
          <div className="hero-actions">
            <button className="hero-btn hero-btn-gold" onClick={() => navigate("/login")}>Access Portal →</button>
            <button className="hero-btn hero-btn-outline" onClick={() => navigate("/gallery")}>View Campus</button>
          </div>
          <div className="hero-stats">
            {[["40+","Years of Excellence"],["5000+","Alumni Worldwide"],["100+","Faculty Members"],["20+","Departments"]].map(([n,l],i,a) => (
              <>
                <div className="hero-stat" key={l}>
                  <div className="hero-stat-num">{n}</div>
                  <div className="hero-stat-lbl">{l}</div>
                </div>
                {i < a.length-1 && <div className="hero-divider" key={"d"+i}/>}
              </>
            ))}
          </div>
        </div>

        {/* Scroll indicator */}
        <div className="hero-scroll">
          <div className="hero-scroll-dot" onClick={() => window.scrollTo({top: window.innerHeight, behavior:"smooth"})} />
        </div>
      </section>

      {/* Quick links */}
      <section className="section">
        <div className="section-inner">
          <div className="section-badge section-badge-gold">✦ Our Portal</div>
          <h2 className="section-title">Everything you need, in one place</h2>
          <p className="section-sub">From academic records to campus life — KITSW Portal connects every member of our community.</p>
          <div className="quick-grid">
            {quickLinks.map(q => (
              <div className="quick-card" key={q.title} onClick={() => navigate(q.href)}>
                <div className="quick-icon">{q.icon}</div>
                <div className="quick-title">{q.title}</div>
                <div className="quick-desc">{q.desc}</div>
                <div className="quick-arrow">{q.label}</div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="footer">
        <div className="footer-logo">
          <img src="/college-logo.png" alt="KITSW" />
          <span className="footer-name">KITSW</span>
        </div>
        <div className="footer-links">
          {[["Portal", "/login"],["Gallery","/gallery"],["Achievements","/achievements"]].map(([l,h]) => (
            <span key={l} className="footer-link" onClick={() => navigate(h)}>{l}</span>
          ))}
        </div>
        <div className="footer-copy">© {new Date().getFullYear()} Kakatiya Institute of Technology & Science · Warangal, Telangana · All rights reserved</div>
      </footer>
    </>
  );
}
