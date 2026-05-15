import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import api from "../../api/axios";
import DashboardLayout from "../../components/dashboardlayout";
import "../../design_system.css";
import StudentGrid from "./StudentGrid";

export default function HODDashboard() {
  const [active, setActive]   = useState("overview");
  const [data, setData]       = useState(null);
  const [loading, setLoading] = useState(true);
  const [unread, setUnread]     = useState(0);
  const navigate = useNavigate();

  useEffect(() => {
    api.get("hod/dashboard/")
      .then(r => setData(r.data))
      .catch(() => {})
      .finally(() => setLoading(false));
    api.get("inbox/?box=inbox")
      .then(r => setUnread(r.data.filter(m => !m.is_read).length))
      .catch(() => {});
  }, []);

  const navItems = [
    { label: "Overview",       active: active === "overview",       onClick: () => setActive("overview")       },
    { label: "Students",       active: active === "students",       onClick: () => setActive("students")       },
    { label: "Faculty",        active: active === "faculty",        onClick: () => setActive("faculty")        },
    { label: "Upload Faculty", active: active === "uploadfaculty",  onClick: () => setActive("uploadfaculty")  },
    { label: "Classes",        active: active === "classes",        onClick: () => setActive("classes")        },
    { label: "Courses",        active: active === "courses",        onClick: () => setActive("courses")        },
    { label: "Timetable",      active: active === "timetable",      onClick: () => navigate("/hod/timetable")  },
    { label: "Media",          active: active === "media",          onClick: () => setActive("media")          },
    { label: "Projects",       active: active === "projects",       onClick: () => setActive("projects")       },
    { label: "Notices",        active: active === "notices",        onClick: () => setActive("notices")        },
    { label: "Inbox",          active: false,                       onClick: () => navigate("/hod/inbox"),     badge: unread || undefined },
    { label: "Profile",        active: false,                       onClick: () => navigate("/hod/profile")    },
  ];

  return (
    <DashboardLayout title="HOD Dashboard" navItems={navItems}>
      {loading ? (
        <div style={{ display: "grid", gap: 16, gridTemplateColumns: "repeat(4,1fr)" }}>
          {[1,2,3,4].map(i => <div key={i} className="ds-skeleton" style={{ height: 100, borderRadius: 18 }} />)}
        </div>
      ) : (
        <div>
          {active === "overview"      && <Overview data={data} />}
          {active === "faculty"       && <FacultyTab data={data} />}
          {active === "uploadfaculty" && <UploadFacultyTab />}
          {active === "students"      && <StudentsTab />}
          {active === "classes"       && <ClassesTab data={data} />}
          {active === "courses"       && <CoursesTab />}
          {active === "media"         && <MediaTab />}
          {active === "projects"      && <ProjectsTab />}
          {active === "notices"       && <NoticesTab notices={data?.recent_notices} />}
        </div>
      )}
    </DashboardLayout>
  );
}

/* ─── Overview ─────────────────────────────── */
function Overview({ data }) {
  const stats = data?.stats || {};
  return (
    <div>
      <div className="ds-section-title" style={{ marginBottom: 20 }}>Department Overview</div>
      <div className="ds-stat-grid ds-stagger">
        {[
          { c:"navy",  icon:"🎓", val: stats.total_students || 0, label: "Students"  },
          { c:"gold",  icon:"👨‍🏫", val: stats.total_faculty  || 0, label: "Faculty"   },
          { c:"green", icon:"📚", val: stats.total_courses  || 0, label: "Courses"   },
          { c:"red",   icon:"🏛️", val: stats.total_classes  || 0, label: "Classes"   },
        ].map(s => (
          <div key={s.label} className={"ds-stat-card " + s.c}>
            <div className="ds-stat-icon">{s.icon}</div>
            <div className="ds-stat-val">{s.val}</div>
            <div className="ds-stat-label">{s.label}</div>
          </div>
        ))}
      </div>

      {data?.low_attendance_classes?.length > 0 && (
        <div className="ds-alert ds-alert-warn" style={{ marginBottom: 24 }}>
          ⚠ {data.low_attendance_classes.length} class(es) have average attendance below 75%:
          {data.low_attendance_classes.map(c => ` ${c.class} (${c.avg}%)`).join(",")}
        </div>
      )}

      <div className="ds-section" style={{ marginTop: 24 }}>
        <div className="ds-section-title" style={{ fontSize: 16, marginBottom: 14 }}>Recent Notices</div>
        {data?.recent_notices?.length === 0 && <div className="ds-alert ds-alert-info">No notices yet.</div>}
        {data?.recent_notices?.map(n => (
          <div className="ds-notice" key={n.id}>
            <div className="ds-notice-title">📢 {n.title}</div>
            <div className="ds-notice-desc">{n.description}</div>
            <div className="ds-notice-date">{new Date(n.created_at).toLocaleDateString()}</div>
          </div>
        ))}
      </div>
    </div>
  );
}

/* ─── Faculty Tab ───────────────────────────── */
function FacultyTab({ data }) {
  const [faculty, setFaculty]       = useState(data?.faculty || []);
  const [courses, setCourses]       = useState([]);
  const [form, setForm]             = useState({ username: "", email: "" });
  const [assignForm, setAssignForm] = useState({ faculty: "", course: "" });
  const [msg, setMsg]               = useState("");

  useEffect(() => {
    api.get("faculty/attendance/").then(r => setCourses(r.data)).catch(() => {});
    api.get("hod/faculty/").then(r => setFaculty(r.data)).catch(() => {});
  }, []);

  const createFaculty = async e => {
    e.preventDefault();
    try {
      const r = await api.post("hod/faculty/", form);
      setMsg("Created! Temp password: " + r.data.temp_password);
      setForm({ username: "", email: "" });
      api.get("hod/faculty/").then(r => setFaculty(r.data));
    } catch (err) { setMsg(err.response?.data?.error || "Failed."); }
  };

  const assignCourse = async e => {
    e.preventDefault();
    try {
      await api.post("hod/assign-course/", assignForm);
      setMsg("Course assigned.");
      api.get("hod/faculty/").then(r => setFaculty(r.data));
    } catch (err) { setMsg(err.response?.data?.error || "Failed."); }
  };

  return (
    <div>
      <div className="ds-section-title" style={{ marginBottom: 20 }}>Faculty Management</div>
      {msg && <div className="ds-alert ds-alert-success" style={{ marginBottom: 16 }}>{msg}</div>}

      <div className="ds-grid-2">
        <div className="ds-card ds-card-body">
          <div className="ds-card-title" style={{ marginBottom: 14 }}>Add Single Faculty</div>
          <form onSubmit={createFaculty} className="ds-form">
            <input className="ds-input" placeholder="Username / Faculty ID" value={form.username} onChange={e => setForm({ ...form, username: e.target.value })} required />
            <input className="ds-input" type="email" placeholder="Email" value={form.email} onChange={e => setForm({ ...form, email: e.target.value })} required />
            <button className="ds-btn ds-btn-primary" type="submit">Create Faculty</button>
          </form>
        </div>
        <div className="ds-card ds-card-body">
          <div className="ds-card-title" style={{ marginBottom: 14 }}>Assign Course to Faculty</div>
          <form onSubmit={assignCourse} className="ds-form">
            <select className="ds-select" value={assignForm.faculty} onChange={e => setAssignForm({ ...assignForm, faculty: e.target.value })} required>
              <option value="">Select Faculty</option>
              {faculty.map(f => <option key={f.id} value={f.id}>{f.username}</option>)}
            </select>
            <select className="ds-select" value={assignForm.course} onChange={e => setAssignForm({ ...assignForm, course: e.target.value })} required>
              <option value="">Select Course</option>
              {courses.map(c => <option key={c.id} value={c.id}>{c.code} – {c.name}</option>)}
            </select>
            <button className="ds-btn ds-btn-primary" type="submit">Assign</button>
          </form>
        </div>
      </div>

      <div className="ds-card" style={{ marginTop: 20 }}>
        <div className="ds-card-header"><div className="ds-card-title">All Faculty ({faculty.length})</div></div>
        <div className="ds-table-wrap">
          <table className="ds-table">
            <thead><tr><th>Username</th><th>Email</th><th>Assigned Courses</th></tr></thead>
            <tbody>
              {faculty.map(f => (
                <tr key={f.id}>
                  <td style={{ fontWeight: 600 }}>{f.username}</td>
                  <td>{f.email}</td>
                  <td>{f.courses?.map(c => c.code).join(", ") || <span style={{ color: "var(--slate-light)" }}>None yet</span>}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}

/* ─── Upload Faculty Tab ────────────────────── */
function UploadFacultyTab() {
  const [uploadFile, setUploadFile] = useState(null);
  const [uploading, setUploading]   = useState(false);
  const [msg, setMsg]               = useState("");
  const [result, setResult]         = useState(null);

  const handleUpload = async e => {
    e.preventDefault();
    if (!uploadFile) { setMsg("Please select a file."); return; }
    setUploading(true); setMsg(""); setResult(null);
    const fd = new FormData();
    fd.append("excel_file", uploadFile);
    try {
      const res = await api.post("hod/faculty/upload/", fd, { headers: { "Content-Type": "multipart/form-data" } });
      setResult(res.data);
      setMsg(res.data.message);
      setUploadFile(null);
    } catch (err) { setMsg(err.response?.data?.error || "Upload failed."); }
    finally { setUploading(false); }
  };

  return (
    <div>
      <div className="ds-section-title" style={{ marginBottom: 8 }}>Upload Faculty</div>
      <p style={{ fontSize: 13, color: "var(--slate)", marginBottom: 24 }}>Bulk create faculty accounts from Excel or CSV.</p>

      <div className="ds-card ds-card-body" style={{ maxWidth: 560, marginBottom: 24 }}>
        <div className="ds-card-title" style={{ marginBottom: 16 }}>📤 Bulk Faculty Upload</div>
        <div className="ds-alert ds-alert-info" style={{ marginBottom: 16 }}>
          <div><strong>Required:</strong> FacultyID, Name, Email</div>
          <div><strong>Optional:</strong> Department, Designation</div>
        </div>
        {msg && <div className={"ds-alert " + (result ? "ds-alert-success" : "ds-alert-error")} style={{ marginBottom: 14 }}>{msg}</div>}
        <form onSubmit={handleUpload} className="ds-form">
          <input type="file" className="ds-input" accept=".xlsx,.xls,.csv" onChange={e => setUploadFile(e.target.files[0])} required />
          <button className="ds-btn ds-btn-gold" type="submit" disabled={uploading}>
            {uploading ? <><span className="ds-spinner" /> Uploading…</> : "📤 Upload & Create Accounts"}
          </button>
        </form>
      </div>

      {result && (
        <div className="ds-card ds-card-body" style={{ maxWidth: 560 }}>
          <div className="ds-card-title" style={{ marginBottom: 14 }}>Upload Result</div>
          <div className="ds-table-wrap">
            <table className="ds-table">
              <tbody>
                <tr><td>Accounts created</td><td style={{ fontWeight: 700, color: "var(--success)" }}>{result.created}</td></tr>
                <tr><td>Skipped</td><td style={{ color: "var(--slate)" }}>{result.skipped}</td></tr>
                <tr><td>Errors</td><td style={{ color: "var(--danger)" }}>{result.errors?.length || 0}</td></tr>
              </tbody>
            </table>
          </div>
          {result.errors?.length > 0 && result.errors.map((e, i) => (
            <div key={i} style={{ fontSize: 12, color: "var(--danger)", marginTop: 6 }}>• {e}</div>
          ))}
        </div>
      )}
    </div>
  );
}

/* ── Photo Upload Sub-component ── */
function PhotoUploadSubTab() {
  const [file, setFile]       = useState(null);
  const [loading, setLoading] = useState(false);
  const [result, setResult]   = useState(null);
  const [msg, setMsg]         = useState({ text:"", type:"" });

  const upload = async e => {
    e.preventDefault();
    if (!file) { setMsg({ text:"Select a file.", type:"error" }); return; }
    setLoading(true); setResult(null); setMsg({ text:"", type:"" });
    const fd = new FormData(); fd.append("excel_file", file);
    try {
      const res = await api.post("hod/students/upload-photos/", fd, { headers:{"Content-Type":"multipart/form-data"} });
      setResult(res.data);
      setMsg({ text: res.data.message, type:"success" });
    } catch(err) { setMsg({ text: err.response?.data?.error || "Upload failed.", type:"error" }); }
    finally { setLoading(false); }
  };

  return (
    <form onSubmit={upload} className="ds-form">
      <input type="file" className="ds-input" accept=".xlsx,.xls" onChange={e=>setFile(e.target.files[0])} required/>
      <button className="ds-btn ds-btn-gold" type="submit" disabled={loading} style={{alignSelf:"flex-start"}}>
        {loading ? <><span className="ds-spinner"/>Uploading…</> : "🖼️ Upload Photos"}
      </button>
      {msg.text && <div className={"ds-alert ds-alert-"+msg.type}>{msg.text}</div>}
      {result && (
        <div style={{display:"flex",gap:12,flexWrap:"wrap",marginTop:4}}>
          <div style={{textAlign:"center",padding:"10px 18px",background:"var(--success-bg)",borderRadius:10}}>
            <div style={{fontSize:22,fontWeight:700,color:"var(--success)"}}>{result.updated}</div>
            <div style={{fontSize:11,color:"var(--success)",fontWeight:600,textTransform:"uppercase"}}>Updated</div>
          </div>
          {result.not_found?.length > 0 && (
            <div style={{textAlign:"center",padding:"10px 18px",background:"var(--warn-bg)",borderRadius:10}}>
              <div style={{fontSize:22,fontWeight:700,color:"var(--warn)"}}>{result.not_found.length}</div>
              <div style={{fontSize:11,color:"var(--warn)",fontWeight:600,textTransform:"uppercase"}}>Not Found</div>
            </div>
          )}
        </div>
      )}
      {result?.not_found?.length > 0 && (
        <div style={{fontSize:12,color:"var(--warn)"}}>
          Not found: {result.not_found.join(", ")}
        </div>
      )}
    </form>
  );
}

/* ─── Students Tab ──────────────────────────── */
function StudentsTab() {
  const [students, setStudents]   = useState([]);
  const [classes, setClasses]     = useState([]);
  const [search, setSearch]       = useState("");
  const [subTab, setSubTab]       = useState("directory");
  const [uploadFile, setFile]     = useState(null);
  const [uploading, setUploading] = useState(false);
  const [uploadResult, setResult] = useState(null);
  const [form, setForm]           = useState({ roll_number:"", name:"", email:"", personal_email:"", department:"", year:"", semester:"", section:"", mobile:"" });
  const [enrollForm, setEnrollForm] = useState({ student:"", academic_class:"" });
  const [msg, setMsg]             = useState({ text:"", type:"" });

  const load = () => {
    api.get("hod/students/").then(r => setStudents(r.data)).catch(() => {});
    api.get("hod/classes/").then(r => setClasses(r.data)).catch(() => {});
  };
  useEffect(() => { load(); }, []);

  const addSingle = async e => {
    e.preventDefault(); setMsg({ text:"", type:"" });
    try {
      const res = await api.post("hod/students/add/", form);
      setMsg({ text: res.data.message, type:"success" });
      setForm({ roll_number:"", name:"", email:"", personal_email:"", department:"", year:"", semester:"", section:"", mobile:"" });
      load();
    } catch (err) { setMsg({ text: err.response?.data?.error || "Failed.", type:"error" }); }
  };

  const bulkUpload = async e => {
    e.preventDefault(); setUploading(true); setResult(null); setMsg({ text:"", type:"" });
    const fd = new FormData(); fd.append("excel_file", uploadFile);
    try {
      const res = await api.post("hod/students/upload/", fd, { headers:{ "Content-Type":"multipart/form-data" } });
      setResult(res.data); setMsg({ text: res.data.message, type:"success" }); load();
    } catch (err) { setMsg({ text: err.response?.data?.error || "Upload failed.", type:"error" }); }
    finally { setUploading(false); }
  };

  const enroll = async e => {
    e.preventDefault();
    try {
      await api.post("hod/enroll/", enrollForm);
      setMsg({ text:"Student enrolled successfully.", type:"success" }); load();
    } catch (err) { setMsg({ text: err.response?.data?.error || "Failed.", type:"error" }); }
  };

  const filtered = students.filter(s =>
    s.name.toLowerCase().includes(search.toLowerCase()) ||
    s.roll_number.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div>
      <div style={{ display:"flex", alignItems:"center", justifyContent:"space-between", marginBottom:20, flexWrap:"wrap", gap:10 }}>
        <div className="ds-section-title">🎓 Student Management</div>
        <div style={{ fontSize:13, color:"var(--slate)" }}>{students.length} total students</div>
      </div>

      {msg.text && <div className={"ds-alert ds-alert-"+msg.type} style={{ marginBottom:16 }}>{msg.text}</div>}

      {/* Sub tabs */}
      <div style={{ display:"flex", gap:8, marginBottom:24, flexWrap:"wrap" }}>
        {[["directory","👥 Photo Grid"],["list","📋 All Students"],["add","➕ Add Single"],["upload","📤 Bulk Upload"],["photos","🖼️ Upload Photos"],["enroll","🏛️ Enroll in Class"]].map(([v,l]) => (
          <button key={v} className={"ds-btn ds-btn-sm "+(subTab===v?"ds-btn-primary":"ds-btn-ghost")} onClick={() => setSubTab(v)}>{l}</button>
        ))}
      </div>

      {/* Photo Grid */}
      {subTab==="directory" && <StudentGrid />}

      {/* List */}
      {subTab==="list" && (
        <>
          <input className="ds-input" placeholder="🔍 Search by name or roll number…" value={search} onChange={e => setSearch(e.target.value)} style={{ maxWidth:360, marginBottom:16 }} />
          <div className="ds-table-wrap">
            <table className="ds-table">
              <thead><tr><th>Roll No</th><th>Name</th><th>Email</th><th>Dept</th><th>Year</th><th>Sem</th><th>Section</th><th>Class</th></tr></thead>
              <tbody>
                {filtered.map(s => (
                  <tr key={s.id}>
                    <td style={{ fontFamily:"monospace", fontWeight:700 }}>{s.roll_number}</td>
                    <td style={{ fontWeight:500 }}>{s.name}</td>
                    <td style={{ fontSize:12, color:"var(--slate)" }}>{s.email}</td>
                    <td>{s.department}</td>
                    <td style={{ textAlign:"center" }}>Year {s.year}</td>
                    <td style={{ textAlign:"center" }}>Sem {s.semester}</td>
                    <td style={{ textAlign:"center" }}>{s.section || "—"}</td>
                    <td>{s.class || <span style={{ color:"var(--slate-light)", fontStyle:"italic" }}>Not enrolled</span>}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </>
      )}

      {/* Add Single */}
      {subTab==="add" && (
        <div style={{ maxWidth:580 }}>
          <div className="ds-card ds-card-body">
            <div className="ds-card-title" style={{ marginBottom:18 }}>➕ Add New Student</div>
            <form onSubmit={addSingle} className="ds-form">
              <div className="ds-form-row">
                <div><label className="ds-label">Roll Number *</label><input className="ds-input" value={form.roll_number} onChange={e => setForm({...form,roll_number:e.target.value})} required placeholder="e.g. B22IT001"/></div>
                <div><label className="ds-label">Full Name *</label><input className="ds-input" value={form.name} onChange={e => setForm({...form,name:e.target.value})} required placeholder="Student full name"/></div>
              </div>
              <div className="ds-form-row">
                <div><label className="ds-label">Email *</label><input className="ds-input" type="email" value={form.email} onChange={e => setForm({...form,email:e.target.value})} required/></div>
                <div><label className="ds-label">Mobile</label><input className="ds-input" value={form.mobile} onChange={e => setForm({...form,mobile:e.target.value})} placeholder="+91XXXXXXXXXX"/></div>
              </div>
              <div className="ds-form-row">
                <div><label className="ds-label">Department *</label><input className="ds-input" value={form.department} onChange={e => setForm({...form,department:e.target.value})} required placeholder="e.g. IT"/></div>
                <div><label className="ds-label">Year *</label><input className="ds-input" type="number" min="1" max="4" value={form.year} onChange={e => setForm({...form,year:e.target.value})} required placeholder="1–4"/></div>
              </div>
              <div className="ds-form-row">
                <div><label className="ds-label">Semester *</label><input className="ds-input" type="number" min="1" max="8" value={form.semester} onChange={e => setForm({...form,semester:e.target.value})} required placeholder="1–8"/></div>
                <div><label className="ds-label">Section</label><input className="ds-input" value={form.section} onChange={e => setForm({...form,section:e.target.value})} placeholder="A or B"/></div>
              </div>
              <button className="ds-btn ds-btn-primary" type="submit" style={{ alignSelf:"flex-start" }}>➕ Create Student Account</button>
            </form>
          </div>
        </div>
      )}

      {/* Bulk Upload */}
      {subTab==="upload" && (
        <div style={{ maxWidth:560 }}>
          <div className="ds-card ds-card-body" style={{ marginBottom:20 }}>
            <div className="ds-card-title" style={{ marginBottom:14 }}>📤 Bulk Upload Students</div>
            <div className="ds-alert ds-alert-info" style={{ marginBottom:16 }}>
              <div><strong>Required columns:</strong> StudentID, Name, Email, Department, Year, Semester, Section</div>
              <div style={{ marginTop:4 }}>Student accounts are auto-created and login credentials are emailed.</div>
            </div>
            <form onSubmit={bulkUpload} className="ds-form">
              <input type="file" className="ds-input" accept=".xlsx,.xls,.csv" onChange={e => setFile(e.target.files[0])} required/>
              <button className="ds-btn ds-btn-gold" type="submit" disabled={uploading} style={{ alignSelf:"flex-start" }}>
                {uploading ? <><span className="ds-spinner"/> Uploading…</> : "📤 Upload & Create Accounts"}
              </button>
            </form>
          </div>
          {uploadResult && (
            <div className="ds-card ds-card-body">
              <div className="ds-card-title" style={{ marginBottom:12 }}>Upload Result</div>
              <div style={{ display:"flex", gap:16, marginBottom:12 }}>
                <div style={{ textAlign:"center", padding:"10px 20px", background:"var(--success-bg)", borderRadius:10 }}>
                  <div style={{ fontSize:24, fontWeight:700, color:"var(--success)" }}>{uploadResult.created}</div>
                  <div style={{ fontSize:11, color:"var(--success)", fontWeight:600, textTransform:"uppercase" }}>Created</div>
                </div>
                <div style={{ textAlign:"center", padding:"10px 20px", background:"var(--mist)", borderRadius:10 }}>
                  <div style={{ fontSize:24, fontWeight:700, color:"var(--slate)" }}>{uploadResult.skipped}</div>
                  <div style={{ fontSize:11, color:"var(--slate)", fontWeight:600, textTransform:"uppercase" }}>Skipped</div>
                </div>
                <div style={{ textAlign:"center", padding:"10px 20px", background:"var(--danger-bg)", borderRadius:10 }}>
                  <div style={{ fontSize:24, fontWeight:700, color:"var(--danger)" }}>{uploadResult.errors?.length || 0}</div>
                  <div style={{ fontSize:11, color:"var(--danger)", fontWeight:600, textTransform:"uppercase" }}>Errors</div>
                </div>
              </div>
              {uploadResult.errors?.map((e,i) => <div key={i} style={{ fontSize:12, color:"var(--danger)", marginBottom:4 }}>• {e}</div>)}
            </div>
          )}
        </div>
      )}

      {/* Photos Upload */}
      {subTab==="photos" && (
        <div style={{maxWidth:560}}>
          <div className="ds-card ds-card-body" style={{marginBottom:20}}>
            <div className="ds-card-title" style={{marginBottom:14}}>🖼️ Upload Student Photos from Excel</div>
            <div className="ds-alert ds-alert-info" style={{marginBottom:16}}>
              <div>Upload an Excel file with <strong>embedded student photos</strong>.</div>
              <div style={{marginTop:4}}>Photos are matched to students by the <strong>StudentID</strong> column.</div>
              <div style={{marginTop:4}}>Multiple images per row → largest is used. Existing photos are replaced.</div>
            </div>
            <PhotoUploadSubTab />
          </div>
        </div>
      )}

      {/* Enroll */}
      {subTab==="enroll" && (
        <div style={{ maxWidth:480 }}>
          <div className="ds-card ds-card-body">
            <div className="ds-card-title" style={{ marginBottom:14 }}>🏛️ Enroll Student in Class</div>
            <form onSubmit={enroll} className="ds-form">
              <div>
                <label className="ds-label">Student</label>
                <select className="ds-select" value={enrollForm.student} onChange={e => setEnrollForm({...enrollForm,student:e.target.value})} required>
                  <option value="">Select Student</option>
                  {students.map(s => <option key={s.id} value={s.id}>{s.roll_number} – {s.name}</option>)}
                </select>
              </div>
              <div>
                <label className="ds-label">Class</label>
                <select className="ds-select" value={enrollForm.academic_class} onChange={e => setEnrollForm({...enrollForm,academic_class:e.target.value})} required>
                  <option value="">Select Class</option>
                  {classes.map(c => <option key={c.id} value={c.id}>{c.name} – Sem {c.semester}</option>)}
                </select>
              </div>
              <button className="ds-btn ds-btn-primary" type="submit" style={{ alignSelf:"flex-start" }}>✓ Enroll</button>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}

/* ─── Classes Tab ───────────────────────────── */
function ClassesTab({ data }) {
  const [classes, setClasses]       = useState(data?.classes || []);
  const [faculty, setFaculty]       = useState([]);
  const [form, setForm]             = useState({ name: "", semester: "", department: "", section: "" });
  const [teacherForm, setTeacherForm] = useState({ academic_class: "", faculty: "" });
  const [msg, setMsg]               = useState("");

  useEffect(() => {
    api.get("hod/faculty/").then(r => setFaculty(r.data)).catch(() => {});
    api.get("hod/classes/").then(r => setClasses(r.data)).catch(() => {});
  }, []);

  const createClass = async e => {
    e.preventDefault();
    try {
      await api.post("hod/classes/", form);
      setMsg("Class created.");
      api.get("hod/classes/").then(r => setClasses(r.data));
      setForm({ name: "", semester: "", department: "", section: "" });
    } catch (err) { setMsg(err.response?.data?.error || "Failed."); }
  };

  const setClassTeacher = async e => {
    e.preventDefault();
    try {
      const res = await api.post("hod/set-class-teacher/", teacherForm);
      setMsg(res.data.message + " Faculty notified by email.");
      api.get("hod/classes/").then(r => setClasses(r.data));
      setTeacherForm({ academic_class: "", faculty: "" });
    } catch (err) { setMsg(err.response?.data?.error || "Failed."); }
  };

  return (
    <div>
      <div className="ds-section-title" style={{ marginBottom: 20 }}>Academic Classes</div>
      {msg && <div className="ds-alert ds-alert-success" style={{ marginBottom: 16 }}>{msg}</div>}

      <div className="ds-grid-2" style={{ marginBottom: 20 }}>
        <div className="ds-card ds-card-body">
          <div className="ds-card-title" style={{ marginBottom: 14 }}>Create New Class</div>
          <form onSubmit={createClass} className="ds-form">
            <input className="ds-input" placeholder="Class name (e.g. CSE-3A)" value={form.name} onChange={e => setForm({ ...form, name: e.target.value })} required />
            <input className="ds-input" type="number" min="1" max="8" placeholder="Semester (1-8)" value={form.semester} onChange={e => setForm({ ...form, semester: e.target.value })} required />
            <input className="ds-input" placeholder="Department (e.g. IT)" value={form.department} onChange={e => setForm({ ...form, department: e.target.value })} required />
            <input className="ds-input" placeholder="Section (e.g. A)" value={form.section} onChange={e => setForm({ ...form, section: e.target.value })} />
            <button className="ds-btn ds-btn-primary" type="submit">Create</button>
          </form>
        </div>
        <div className="ds-card ds-card-body">
          <div className="ds-card-title" style={{ marginBottom: 6 }}>Assign Class Teacher</div>
          <p style={{ fontSize: 12, color: "var(--slate)", marginBottom: 14 }}>Faculty will be notified by email.</p>
          <form onSubmit={setClassTeacher} className="ds-form">
            <select className="ds-select" value={teacherForm.academic_class} onChange={e => setTeacherForm({ ...teacherForm, academic_class: e.target.value })} required>
              <option value="">Select Class</option>
              {classes.map(c => <option key={c.id} value={c.id}>{c.name} {c.class_teacher_name ? "("+c.class_teacher_name+")" : ""}</option>)}
            </select>
            <select className="ds-select" value={teacherForm.faculty} onChange={e => setTeacherForm({ ...teacherForm, faculty: e.target.value })} required>
              <option value="">Select Faculty</option>
              {faculty.map(f => <option key={f.id} value={f.id}>{f.username}</option>)}
            </select>
            <button className="ds-btn ds-btn-primary" type="submit">Assign Class Teacher</button>
          </form>
        </div>
      </div>

      <div className="ds-table-wrap">
        <table className="ds-table">
          <thead><tr><th>Name</th><th>Semester</th><th>Department</th><th>Section</th><th>Students</th><th>Class Teacher</th><th>Courses</th></tr></thead>
          <tbody>
            {classes.map(c => (
              <tr key={c.id}>
                <td style={{ fontWeight: 600 }}>{c.name}</td>
                <td>Sem {c.semester}</td>
                <td>{c.department}</td>
                <td>{c.section || "—"}</td>
                <td>{c.student_count}</td>
                <td>{c.class_teacher_name ? <span style={{ color: "var(--success)", fontWeight: 500 }}>{c.class_teacher_name}</span> : <span style={{ color: "var(--slate-light)", fontStyle: "italic" }}>Not assigned</span>}</td>
                <td style={{ fontSize: 12 }}>{c.courses?.map(x => x.code).join(", ") || "—"}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}

/* ─── Courses Tab ───────────────────────────── */
/* ─── Courses Tab ──────────────────────────── */
function CoursesTab_OLD() {
  const [suggestions, setSuggestions] = useState([]);
  const [selections, setSelections]   = useState({});
  const [msg, setMsg]                 = useState("");
  const [loading, setLoading]         = useState(true);

  useEffect(() => {
    api.get("hod/course-suggestions/")
      .then(r => {
        setSuggestions(r.data.unassigned_courses || []);
        const pre = {};
        (r.data.unassigned_courses || []).forEach(c => {
          if (c.suggested_faculty?.length) pre[c.course_id] = c.suggested_faculty[0].id;
        });
        setSelections(pre);
      })
      .catch(() => {})
      .finally(() => setLoading(false));
  }, []);

  const confirm = async () => {
    const assignments = Object.entries(selections)
      .filter(([, fid]) => fid)
      .map(([cid, fid]) => ({ course: parseInt(cid), faculty: parseInt(fid) }));
    if (!assignments.length) { setMsg("No assignments selected."); return; }
    try {
      const res = await api.post("hod/course-suggestions/", { assignments });
      setMsg(res.data.message);
      api.get("hod/course-suggestions/").then(r => setSuggestions(r.data.unassigned_courses || []));
    } catch { setMsg("Failed."); }
  };

  const TYPE_COLORS = { Theory: "#dbeafe", Lab: "#dcfce7", Elective: "#fef9c3" };

  return (
    <div>
      <div className="ds-section-title" style={{ marginBottom: 8 }}>Course Assignment</div>
      <p style={{ fontSize: 13, color: "var(--slate)", marginBottom: 20 }}>Courses with no faculty assigned. Select faculty and confirm — they will be notified by email.</p>
      {msg && <div className="ds-alert ds-alert-success" style={{ marginBottom: 16 }}>{msg}</div>}
      {loading && <div className="ds-skeleton" style={{ height: 200, borderRadius: 12 }} />}
      {!loading && suggestions.length === 0 && (
        <div className="ds-alert ds-alert-success">✓ All courses have faculty assigned.</div>
      )}
      {suggestions.length > 0 && (
        <>
          <div className="ds-table-wrap" style={{ marginBottom: 16 }}>
            <table className="ds-table">
              <thead><tr><th>Course</th><th>Type</th><th>Credits</th><th>Semester</th><th>Class</th><th>Assign Faculty</th></tr></thead>
              <tbody>
                {suggestions.map(c => (
                  <tr key={c.course_id}>
                    <td><div style={{ fontWeight: 700 }}>{c.course_code}</div><div style={{ fontSize: 11, color: "var(--slate)" }}>{c.course_name}</div></td>
                    <td><span className="ds-badge" style={{ background: TYPE_COLORS[c.course_type] || "#f1f5f9", color: "#334155" }}>{c.course_type}</span></td>
                    <td style={{ textAlign: "center" }}>{c.credits}</td>
                    <td style={{ textAlign: "center" }}>Sem {c.semester}</td>
                    <td>{c.class}</td>
                    <td>
                      <select className="ds-select" value={selections[c.course_id] || ""} onChange={e => setSelections({ ...selections, [c.course_id]: e.target.value })} style={{ minWidth: 140 }}>
                        <option value="">— Skip —</option>
                        {c.suggested_faculty.map(f => <option key={f.id} value={f.id}>{f.username}</option>)}
                      </select>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <button className="ds-btn ds-btn-gold" onClick={confirm}>✓ Confirm Assignments & Notify Faculty</button>
        </>
      )}
    </div>
  );
}

function CoursesTab() {
  const [subTab, setSubTab]           = useState("list");
  const [courses, setCourses]         = useState([]);
  const [classes, setClasses]         = useState([]);
  const [faculty, setFaculty]         = useState([]);
  const [suggestions, setSuggestions] = useState([]);
  const [selections, setSelections]   = useState({});
  const [uploadFile, setFile]         = useState(null);
  const [uploading, setUploading]     = useState(false);
  const [uploadResult, setResult]     = useState(null);
  const [form, setForm]               = useState({ code:"", name:"", semester:"", department:"", credits:"3", course_type:"Theory", max_marks:"100", academic_class:"" });
  const [msg, setMsg]                 = useState({ text:"", type:"" });

  const TYPE_COLORS = { Theory:"#dbeafe", Lab:"#dcfce7", Elective:"#fef9c3" };
  const TYPE_TEXT   = { Theory:"#1e40af", Lab:"#166534", Elective:"#854d0e" };

  const loadAll = () => {
    api.get("hod/course-suggestions/").then(r => {
      setSuggestions(r.data.unassigned_courses || []);
      const pre = {};
      (r.data.unassigned_courses || []).forEach(c => {
        if (c.suggested_faculty?.length) pre[c.course_id] = c.suggested_faculty[0].id;
      });
      setSelections(pre);
    }).catch(() => {});
    // Load all courses via classes
    api.get("hod/classes/").then(r => {
      setClasses(r.data);
      const all = [];
      r.data.forEach(cls => (cls.courses||[]).forEach(c => all.push({...c, class_name: cls.name})));
      setCourses(all);
    }).catch(() => {});
    api.get("hod/faculty/").then(r => setFaculty(r.data)).catch(() => {});
  };

  useEffect(() => { loadAll(); }, []);

  const addSingle = async e => {
    e.preventDefault(); setMsg({ text:"", type:"" });
    try {
      await api.post("hod/courses/add/", form);
      setMsg({ text:"Course created and ready for faculty assignment.", type:"success" });
      setForm({ code:"", name:"", semester:"", department:"", credits:"3", course_type:"Theory", max_marks:"100", academic_class:"" });
      loadAll();
    } catch (err) { setMsg({ text: err.response?.data?.error || "Failed.", type:"error" }); }
  };

  const bulkUpload = async e => {
    e.preventDefault(); setUploading(true); setResult(null); setMsg({ text:"", type:"" });
    const fd = new FormData(); fd.append("excel_file", uploadFile);
    try {
      const res = await api.post("hod/courses/upload/", fd, { headers:{ "Content-Type":"multipart/form-data" } });
      setResult(res.data); setMsg({ text: res.data.message || "Upload complete.", type:"success" }); loadAll();
    } catch (err) { setMsg({ text: err.response?.data?.error || "Upload failed. Check file format.", type:"error" }); }
    finally { setUploading(false); }
  };

  const assignFaculty = async () => {
    const assignments = Object.entries(selections).filter(([,f])=>f).map(([c,f])=>({ course:parseInt(c), faculty:parseInt(f) }));
    if (!assignments.length) { setMsg({ text:"No assignments selected.", type:"error" }); return; }
    try {
      const res = await api.post("hod/course-suggestions/", { assignments });
      setMsg({ text: res.data.message, type:"success" }); loadAll();
    } catch { setMsg({ text:"Failed.", type:"error" }); }
  };

  return (
    <div>
      <div style={{ display:"flex", alignItems:"center", justifyContent:"space-between", marginBottom:20, flexWrap:"wrap", gap:10 }}>
        <div className="ds-section-title">📚 Course Management</div>
        <div style={{ fontSize:13, color:"var(--slate)" }}>{courses.length} total courses</div>
      </div>

      {msg.text && <div className={"ds-alert ds-alert-"+msg.type} style={{ marginBottom:16 }}>{msg.text}</div>}

      {/* Sub tabs */}
      <div style={{ display:"flex", gap:8, marginBottom:24, flexWrap:"wrap" }}>
        {[["list","📋 All Courses"],["add","➕ Add Single"],["upload","📤 Bulk Upload"],["assign","👨‍🏫 Assign Faculty"]].map(([v,l]) => (
          <button key={v} className={"ds-btn ds-btn-sm "+(subTab===v?"ds-btn-primary":"ds-btn-ghost")} onClick={()=>setSubTab(v)}>{l}</button>
        ))}
      </div>

      {/* ── All Courses ── */}
      {subTab==="list" && (
        <div className="ds-table-wrap">
          {courses.length===0 && <div className="ds-alert ds-alert-info" style={{margin:16}}>No courses yet. Add single or bulk upload.</div>}
          <table className="ds-table">
            <thead><tr><th>Code</th><th>Name</th><th>Type</th><th>Credits</th><th>Semester</th><th>Class</th><th>Max Marks</th></tr></thead>
            <tbody>
              {courses.map((c,i) => (
                <tr key={i}>
                  <td><span style={{fontFamily:"monospace",fontWeight:700,color:"var(--navy)"}}>{c.code}</span></td>
                  <td style={{fontWeight:500}}>{c.name}</td>
                  <td><span style={{background:TYPE_COLORS[c.course_type]||"#f1f5f9",color:TYPE_TEXT[c.course_type]||"#334155",padding:"3px 10px",borderRadius:12,fontSize:11,fontWeight:700}}>{c.course_type}</span></td>
                  <td style={{textAlign:"center"}}>{c.credits}</td>
                  <td style={{textAlign:"center"}}>Sem {c.semester}</td>
                  <td>{c.class_name}</td>
                  <td style={{textAlign:"center"}}>{c.max_marks}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {/* ── Add Single ── */}
      {subTab==="add" && (
        <div style={{maxWidth:620}}>
          <div className="ds-card ds-card-body">
            <div className="ds-card-title" style={{marginBottom:18}}>➕ Add New Course</div>
            <form onSubmit={addSingle} className="ds-form">
              <div className="ds-form-row">
                <div><label className="ds-label">Course Code *</label><input className="ds-input" value={form.code} onChange={e=>setForm({...form,code:e.target.value})} required placeholder="e.g. CS701"/></div>
                <div><label className="ds-label">Course Name *</label><input className="ds-input" value={form.name} onChange={e=>setForm({...form,name:e.target.value})} required placeholder="e.g. Data Structures"/></div>
              </div>
              <div className="ds-form-row">
                <div><label className="ds-label">Department *</label><input className="ds-input" value={form.department} onChange={e=>setForm({...form,department:e.target.value})} required placeholder="e.g. IT"/></div>
                <div><label className="ds-label">Semester *</label><input className="ds-input" type="number" min="1" max="8" value={form.semester} onChange={e=>setForm({...form,semester:e.target.value})} required placeholder="1–8"/></div>
              </div>
              <div className="ds-form-row">
                <div><label className="ds-label">Credits *</label><input className="ds-input" type="number" min="1" max="6" value={form.credits} onChange={e=>setForm({...form,credits:e.target.value})} required/></div>
                <div><label className="ds-label">Max Marks</label><input className="ds-input" type="number" value={form.max_marks} onChange={e=>setForm({...form,max_marks:e.target.value})}/></div>
              </div>
              <div className="ds-form-row">
                <div>
                  <label className="ds-label">Course Type *</label>
                  <select className="ds-select" value={form.course_type} onChange={e=>setForm({...form,course_type:e.target.value})}>
                    <option value="Theory">Theory</option>
                    <option value="Lab">Lab</option>
                    <option value="Elective">Elective</option>
                  </select>
                </div>
                <div>
                  <label className="ds-label">Assign to Class *</label>
                  <select className="ds-select" value={form.academic_class} onChange={e=>setForm({...form,academic_class:e.target.value})} required>
                    <option value="">Select Class</option>
                    {classes.map(c=><option key={c.id} value={c.id}>{c.name} – Sem {c.semester}</option>)}
                  </select>
                </div>
              </div>
              <button className="ds-btn ds-btn-primary" type="submit" style={{alignSelf:"flex-start"}}>➕ Create Course</button>
            </form>
          </div>
        </div>
      )}

      {/* ── Bulk Upload ── */}
      {subTab==="upload" && (
        <div style={{maxWidth:580}}>
          <div className="ds-card ds-card-body" style={{marginBottom:20}}>
            <div className="ds-card-title" style={{marginBottom:14}}>📤 Bulk Upload Courses</div>
            <div className="ds-alert ds-alert-info" style={{marginBottom:16}}>
              <div><strong>Required columns:</strong> CourseCode, CourseName, Semester, Department, Credits, Type</div>
              <div style={{marginTop:4}}><strong>Optional:</strong> MaxMarks (default 100)</div>
              <div style={{marginTop:4}}>Type values: <code>Theory</code> / <code>Lab</code> / <code>Elective</code></div>
              <div style={{marginTop:4}}>Courses are auto-assigned to all matching classes for the department + semester.</div>
            </div>
            <form onSubmit={bulkUpload} className="ds-form">
              <input type="file" className="ds-input" accept=".xlsx,.xls,.csv" onChange={e=>setFile(e.target.files[0])} required/>
              <button className="ds-btn ds-btn-gold" type="submit" disabled={uploading} style={{alignSelf:"flex-start"}}>
                {uploading?<><span className="ds-spinner"/>Uploading…</>:"📤 Upload Courses"}
              </button>
            </form>
          </div>
          {uploadResult && (
            <div className="ds-card ds-card-body">
              <div className="ds-card-title" style={{marginBottom:12}}>Upload Result</div>
              <div style={{display:"flex",gap:14,marginBottom:12,flexWrap:"wrap"}}>
                <div style={{textAlign:"center",padding:"10px 20px",background:"var(--success-bg)",borderRadius:10}}>
                  <div style={{fontSize:24,fontWeight:700,color:"var(--success)"}}>{uploadResult.created||0}</div>
                  <div style={{fontSize:11,color:"var(--success)",fontWeight:600,textTransform:"uppercase"}}>Created</div>
                </div>
                <div style={{textAlign:"center",padding:"10px 20px",background:"var(--mist)",borderRadius:10}}>
                  <div style={{fontSize:24,fontWeight:700,color:"var(--slate)"}}>{uploadResult.skipped||0}</div>
                  <div style={{fontSize:11,color:"var(--slate)",fontWeight:600,textTransform:"uppercase"}}>Skipped</div>
                </div>
              </div>
              {uploadResult.errors?.map((e,i)=><div key={i} style={{fontSize:12,color:"var(--danger)",marginBottom:4}}>• {e}</div>)}
            </div>
          )}
        </div>
      )}

      {/* ── Assign Faculty ── */}
      {subTab==="assign" && (
        <div>
          <p style={{fontSize:13,color:"var(--slate)",marginBottom:16}}>
            Assign faculty to unassigned courses. Suggested faculty are matched by department. Faculty are notified by email on confirmation.
          </p>
          {suggestions.length===0 && <div className="ds-alert ds-alert-success">✓ All courses have faculty assigned.</div>}
          {suggestions.length > 0 && (
            <>
              <div className="ds-table-wrap" style={{marginBottom:16}}>
                <table className="ds-table">
                  <thead><tr><th>Course</th><th>Type</th><th>Credits</th><th>Semester</th><th>Class</th><th>Assign Faculty</th></tr></thead>
                  <tbody>
                    {suggestions.map(c => (
                      <tr key={c.course_id}>
                        <td>
                          <div style={{fontWeight:700,fontFamily:"monospace"}}>{c.course_code}</div>
                          <div style={{fontSize:11,color:"var(--slate)"}}>{c.course_name}</div>
                        </td>
                        <td><span style={{background:TYPE_COLORS[c.course_type]||"#f1f5f9",color:TYPE_TEXT[c.course_type]||"#334155",padding:"3px 10px",borderRadius:12,fontSize:11,fontWeight:700}}>{c.course_type}</span></td>
                        <td style={{textAlign:"center"}}>{c.credits}</td>
                        <td style={{textAlign:"center"}}>Sem {c.semester}</td>
                        <td>{c.class}</td>
                        <td>
                          <select className="ds-select" value={selections[c.course_id]||""} onChange={e=>setSelections({...selections,[c.course_id]:e.target.value})} style={{minWidth:160}}>
                            <option value="">— Skip —</option>
                            {/* Suggested faculty first */}
                            {c.suggested_faculty?.length > 0 && <optgroup label="✦ Suggested">
                              {c.suggested_faculty.map(f=><option key={f.id} value={f.id}>{f.username}</option>)}
                            </optgroup>}
                            <optgroup label="All Faculty">
                              {faculty.filter(f=>!c.suggested_faculty?.find(s=>s.id===f.id)).map(f=><option key={f.id} value={f.id}>{f.username}</option>)}
                            </optgroup>
                          </select>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
              <button className="ds-btn ds-btn-gold" onClick={assignFaculty}>✓ Confirm Assignments & Notify Faculty</button>
            </>
          )}
        </div>
      )}
    </div>
  );
}

/* ─── Projects Tab ──────────────────────────── */
function ProjectsTab() {
  const [projects, setProjects] = useState([]);
  const [filter, setFilter]     = useState("all");
  const [selected, setSelected] = useState(null);
  const [notes, setNotes]       = useState("");
  const [msg, setMsg]           = useState({ text:"", type:"" });

  const load = () => api.get("projects/").then(r => setProjects(r.data)).catch(() => {});
  useEffect(() => { load(); }, []);

  const counts = { all: projects.length, pending: projects.filter(p=>p.status==="pending").length, approved: projects.filter(p=>p.status==="approved").length, rejected: projects.filter(p=>p.status==="rejected").length };
  const filtered = filter === "all" ? projects : projects.filter(p => p.status === filter);

  const action = async (id, st, publish) => {
    const payload = {};
    if (st !== undefined) payload.status = st;
    if (publish !== undefined) payload.is_published = publish;
    if (notes) payload.hod_notes = notes;
    try {
      await api.patch(`projects/${id}/`, payload);
      setMsg({ text: st ? `Project ${st}.` : publish ? "Published!" : "Unpublished.", type:"success" });
      setNotes(""); setSelected(null); load();
    } catch { setMsg({ text:"Action failed.", type:"error" }); }
  };

  const del = async id => {
    if (!window.confirm("Delete this project?")) return;
    await api.delete(`projects/${id}/`); setSelected(null); load();
  };

  const STATUS_BADGE = { pending:"ds-badge-warn", approved:"ds-badge-success", rejected:"ds-badge-danger" };
  const STATUS_LABEL = { pending:"⏳ Pending", approved:"✓ Approved", rejected:"✗ Rejected" };

  return (
    <div>
      <div className="ds-section-title" style={{ marginBottom:8 }}>🗂️ Project Submissions</div>
      <p style={{ fontSize:13, color:"var(--slate)", marginBottom:20 }}>Review, approve, reject and publish student project submissions.</p>

      {msg.text && <div className={"ds-alert ds-alert-"+msg.type} style={{ marginBottom:16 }}>{msg.text}</div>}

      {/* Filter */}
      <div style={{ display:"flex", gap:8, marginBottom:20, flexWrap:"wrap" }}>
        {[["all","All"],["pending","⏳ Pending"],["approved","✓ Approved"],["rejected","✗ Rejected"]].map(([v,l]) => (
          <button key={v} className={"ds-btn ds-btn-sm "+(filter===v?"ds-btn-primary":"ds-btn-ghost")} onClick={() => setFilter(v)}>
            {l} <span className="ds-badge ds-badge-navy" style={{ marginLeft:4 }}>{counts[v]}</span>
          </button>
        ))}
      </div>

      <div style={{ display:"grid", gridTemplateColumns: selected ? "1fr 360px" : "1fr", gap:20 }}>
        {/* List */}
        <div>
          {filtered.length === 0 && <div className="ds-alert ds-alert-info">No submissions found.</div>}
          <div style={{ display:"flex", flexDirection:"column", gap:12 }}>
            {filtered.map(p => (
              <div key={p.id} onClick={() => { setSelected(p); setNotes(p.hod_notes||""); }}
                style={{ background:"white", border:"1.5px solid "+(selected?.id===p.id?"var(--navy)":"var(--border)"),
                  borderRadius:14, padding:18, cursor:"pointer", transition:"all .2s" }}>
                <div style={{ display:"flex", justifyContent:"space-between", flexWrap:"wrap", gap:8 }}>
                  <div style={{ flex:1 }}>
                    <div style={{ fontWeight:700, fontSize:14, color:"var(--navy)", marginBottom:4 }}>🗂️ {p.title}</div>
                    <div style={{ fontSize:12, color:"var(--slate)", marginBottom:6 }}>
                      👤 {p.submitted_by_name} {p.submitted_by_roll && `(${p.submitted_by_roll})`} · 🏛️ {p.class_name||"—"} · 📅 {new Date(p.created_at).toLocaleDateString()}
                    </div>
                    <div style={{ fontSize:13, color:"var(--slate)", lineHeight:1.5, display:"-webkit-box", WebkitLineClamp:2, WebkitBoxOrient:"vertical", overflow:"hidden" }}>{p.description}</div>
                    {p.team_members && <div style={{ fontSize:12, color:"var(--slate)", marginTop:4 }}>👥 {p.team_members}</div>}
                  </div>
                  <div style={{ display:"flex", flexDirection:"column", gap:6, alignItems:"flex-end" }}>
                    <span className={"ds-badge "+STATUS_BADGE[p.status]}>{STATUS_LABEL[p.status]}</span>
                    {p.is_published && <span className="ds-badge ds-badge-info">🌐 Published</span>}
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Review panel */}
        {selected && (
          <div style={{ background:"white", borderRadius:14, border:"1px solid var(--border)", padding:20, position:"sticky", top:20, height:"fit-content" }}>
            <div style={{ display:"flex", justifyContent:"space-between", marginBottom:14 }}>
              <div style={{ fontWeight:700, fontSize:14, color:"var(--navy)" }}>Review</div>
              <button onClick={() => setSelected(null)} style={{ background:"none", border:"none", cursor:"pointer", fontSize:16, color:"var(--slate)" }}>✕</button>
            </div>
            <div style={{ fontWeight:700, color:"var(--navy)", marginBottom:4 }}>{selected.title}</div>
            <div style={{ fontSize:12, color:"var(--slate)", marginBottom:10 }}>by {selected.submitted_by_name} · {new Date(selected.created_at).toLocaleDateString()}</div>
            <div style={{ fontSize:13, lineHeight:1.7, color:"var(--navy)", marginBottom:12 }}>{selected.description}</div>
            {selected.team_members && <div style={{ fontSize:12, color:"var(--slate)", marginBottom:8 }}>👥 {selected.team_members}</div>}
            {selected.link && <a href={selected.link} target="_blank" rel="noreferrer" style={{ fontSize:12, color:"var(--info)" }}>🔗 View Link</a>}
            {selected.file && <div style={{ marginTop:8 }}><a href={selected.file} target="_blank" rel="noreferrer" className="ds-btn ds-btn-ghost ds-btn-sm">📎 Download File</a></div>}

            <div style={{ margin:"14px 0" }}>
              <label className="ds-label">HOD Notes</label>
              <textarea className="ds-textarea" rows={3} value={notes} onChange={e => setNotes(e.target.value)} placeholder="Feedback for the student…"/>
            </div>

            <div style={{ display:"flex", flexDirection:"column", gap:8 }}>
              {selected.status==="pending" && (
                <>
                  <button className="ds-btn ds-btn-primary" onClick={() => action(selected.id,"approved")}>✓ Approve</button>
                  <button className="ds-btn ds-btn-danger" onClick={() => action(selected.id,"rejected")}>✗ Reject</button>
                </>
              )}
              {selected.status==="approved" && (
                <button className="ds-btn ds-btn-gold" onClick={() => action(selected.id, undefined, !selected.is_published)}>
                  {selected.is_published ? "🔒 Unpublish" : "🌐 Publish to Students"}
                </button>
              )}
              {notes !== (selected.hod_notes||"") && (
                <button className="ds-btn ds-btn-ghost" onClick={() => action(selected.id)}>💾 Save Notes</button>
              )}
              <button className="ds-btn ds-btn-danger ds-btn-sm" onClick={() => del(selected.id)}>🗑 Delete</button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

/* ─── Media Tab ─────────────────────────────── */
function MediaTab() {
  const [items, setItems]         = useState([]);
  const [form, setForm]           = useState({ category: "gallery", caption: "", description: "", file: null, media_type: "image" });
  const [uploading, setUploading] = useState(false);
  const [msg, setMsg]             = useState({ text: "", type: "" });

  useEffect(() => {
    api.get("media/").then(r => setItems(r.data)).catch(() => {});
  }, []);

  const upload = async e => {
    e.preventDefault();
    if (!form.file) { setMsg({ text: "Please select a file.", type: "error" }); return; }
    setUploading(true);
    const fd = new FormData();
    fd.append("category", form.category);
    fd.append("caption", form.caption);
    fd.append("description", form.description);
    fd.append("media_type", form.media_type);
    fd.append("file", form.file);
    try {
      const res = await api.post("media/", fd, { headers: { "Content-Type": "multipart/form-data" } });
      setItems(p => [res.data, ...p]);
      setForm({ category: "gallery", caption: "", description: "", file: null, media_type: "image" });
      setMsg({ text: "Posted successfully!", type: "success" });
    } catch (err) { setMsg({ text: err.response?.data?.detail || "Upload failed.", type: "error" }); }
    finally { setUploading(false); }
  };

  const del = async id => {
    if (!window.confirm("Delete this post?")) return;
    await api.delete("media/" + id + "/");
    setItems(p => p.filter(i => i.id !== id));
  };

  const toggleFeatured = async id => {
    const res = await api.patch("media/" + id + "/");
    setItems(p => p.map(i => i.id === id ? res.data : i));
  };

  const gallery      = items.filter(i => i.category === "gallery");
  const achievements = items.filter(i => i.category === "achievement");

  return (
    <div>
      <div className="ds-section-title" style={{ marginBottom: 8 }}>🖼️ Media Management</div>
      <p style={{ fontSize: 13, color: "var(--slate)", marginBottom: 24 }}>Upload photos and videos for the public Gallery and Achievements pages.</p>

      {msg.text && <div className={"ds-alert ds-alert-" + msg.type} style={{ marginBottom: 20 }}>{msg.text}</div>}

      <div className="ds-card ds-card-body" style={{ marginBottom: 28 }}>
        <div className="ds-card-title" style={{ marginBottom: 18 }}>📤 Upload New Media</div>
        <form onSubmit={upload} style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 14 }}>
          <div>
            <label className="ds-label">Category</label>
            <select className="ds-select" value={form.category} onChange={e => setForm({ ...form, category: e.target.value })}>
              <option value="gallery">🖼 Gallery</option>
              <option value="achievement">🏆 Achievement</option>
            </select>
          </div>
          <div>
            <label className="ds-label">Media Type</label>
            <select className="ds-select" value={form.media_type} onChange={e => setForm({ ...form, media_type: e.target.value })}>
              <option value="image">🖼 Image</option>
              <option value="video">▶ Video</option>
            </select>
          </div>
          <div style={{ gridColumn: "1/-1" }}>
            <label className="ds-label">Caption</label>
            <input className="ds-input" placeholder="e.g. Annual Day 2024" value={form.caption} onChange={e => setForm({ ...form, caption: e.target.value })} required />
          </div>
          <div style={{ gridColumn: "1/-1" }}>
            <label className="ds-label">Description (optional)</label>
            <textarea className="ds-textarea" placeholder="Additional details…" value={form.description} onChange={e => setForm({ ...form, description: e.target.value })} rows={2} />
          </div>
          <div style={{ gridColumn: "1/-1" }}>
            <label className="ds-label">File</label>
            <input type="file" className="ds-input" accept="image/*,video/*" onChange={e => setForm({ ...form, file: e.target.files[0] })} required />
          </div>
          <div style={{ gridColumn: "1/-1" }}>
            <button className="ds-btn ds-btn-gold" type="submit" disabled={uploading}>
              {uploading ? <><span className="ds-spinner" /> Uploading…</> : "📤 Post to Website"}
            </button>
          </div>
        </form>
      </div>

      <div style={{ marginBottom: 28 }}>
        <div style={{ display:"flex", alignItems:"center", gap:8, marginBottom:14 }}><span style={{ fontSize:20 }}>🖼️</span><div className="ds-card-title">Gallery Posts ({gallery.length})</div></div>
        {gallery.length === 0 && <div className="ds-alert ds-alert-info">No gallery posts yet.</div>}
        <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill,minmax(180px,1fr))", gap: 14 }}>
          {gallery.map(item => (
            <div key={item.id} style={{ background: "white", border: "1px solid var(--border)", borderRadius: 12, overflow: "hidden" }}>
              {item.media_type === "video"
                ? <video src={item.file} style={{ width: "100%", height: 120, objectFit: "cover" }} muted />
                : <img src={item.file} style={{ width: "100%", height: 120, objectFit: "cover" }} alt={item.caption} />
              }
              <div style={{ padding: "10px 12px" }}>
                <div style={{ fontSize: 12, fontWeight: 600, color: "var(--navy)", marginBottom: 8, overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>{item.caption}</div>
                <div style={{ display: "flex", gap: 6 }}>
                  <button onClick={() => toggleFeatured(item.id)} style={{ flex: 1, padding: "4px 8px", fontSize: 11, borderRadius: 6, border: "1px solid var(--border)", background: item.is_featured ? "#fef9c3" : "var(--mist)", cursor: "pointer" }}>
                    {item.is_featured ? "⭐ Featured" : "☆ Feature"}
                  </button>
                  <button onClick={() => del(item.id)} className="ds-btn ds-btn-danger ds-btn-sm" style={{ fontSize: 11 }}>🗑</button>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>

      <div>
        <div style={{ display:"flex", alignItems:"center", gap:8, marginBottom:14 }}><span style={{ fontSize:20 }}>🏆</span><div className="ds-card-title">Achievement Posts ({achievements.length})</div></div>
        {achievements.length === 0 && <div className="ds-alert ds-alert-info">No achievement posts yet.</div>}
        <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill,minmax(260px,1fr))", gap: 16 }}>
          {achievements.map(item => (
            <div key={item.id} style={{ background: "white", border: "1px solid var(--border)", borderRadius: 14, overflow: "hidden" }}>
              {item.media_type === "video"
                ? <video src={item.file} style={{ width: "100%", height: 160, objectFit: "cover" }} muted />
                : <img src={item.file} style={{ width: "100%", height: 160, objectFit: "cover" }} alt={item.caption} />
              }
              <div style={{ padding: "14px 16px" }}>
                <div style={{ fontSize: 13, fontWeight: 700, color: "var(--navy)", marginBottom: 4 }}>{item.caption}</div>
                {item.description && <div style={{ fontSize: 12, color: "var(--slate)", marginBottom: 10, lineHeight: 1.5 }}>{item.description}</div>}
                <div style={{ display: "flex", gap: 6 }}>
                  <button onClick={() => toggleFeatured(item.id)} style={{ padding: "5px 10px", fontSize: 11, borderRadius: 6, border: "1px solid var(--border)", background: item.is_featured ? "#fef9c3" : "var(--mist)", cursor: "pointer" }}>
                    {item.is_featured ? "⭐ Featured" : "☆ Feature"}
                  </button>
                  <button onClick={() => del(item.id)} className="ds-btn ds-btn-danger ds-btn-sm" style={{ fontSize: 11 }}>🗑 Delete</button>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

/* ─── Notices Tab ───────────────────────────── */
function NoticesTab({ notices = [] }) {
  const [all, setAll]   = useState(notices);
  const [form, setForm] = useState({ title: "", description: "" });
  const [msg, setMsg]   = useState("");

  const post = async e => {
    e.preventDefault();
    try {
      await api.post("notices/", form);
      setMsg("Notice posted.");
      setForm({ title: "", description: "" });
      api.get("notices/").then(r => setAll(r.data));
    } catch { setMsg("Failed."); }
  };

  const del = async id => {
    try {
      await api.delete("notices/" + id + "/");
      setAll(prev => prev.filter(n => n.id !== id));
    } catch { setMsg("Delete failed."); }
  };

  return (
    <div>
      <div className="ds-section-title" style={{ marginBottom: 20 }}>Notices</div>
      {msg && <div className="ds-alert ds-alert-success" style={{ marginBottom: 16 }}>{msg}</div>}

      <div className="ds-card ds-card-body" style={{ marginBottom: 24 }}>
        <div className="ds-card-title" style={{ marginBottom: 14 }}>Post New Notice</div>
        <form onSubmit={post} className="ds-form">
          <input className="ds-input" placeholder="Title" value={form.title} onChange={e => setForm({ ...form, title: e.target.value })} required />
          <textarea className="ds-textarea" placeholder="Description" rows={3} value={form.description} onChange={e => setForm({ ...form, description: e.target.value })} required />
          <button className="ds-btn ds-btn-primary" type="submit" style={{ alignSelf: "flex-start" }}>📢 Post Notice</button>
        </form>
      </div>

      <div className="ds-stagger">
        {all.map(n => (
          <div key={n.id} style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", background: "white", border: "1px solid var(--border)", borderLeft: "4px solid var(--gold)", borderRadius: 12, padding: "14px 18px", marginBottom: 10 }}>
            <div>
              <div style={{ fontWeight: 600, fontSize: 14, color: "var(--navy)" }}>{n.title}</div>
              <div style={{ fontSize: 13, color: "var(--slate)", marginTop: 4, lineHeight: 1.5 }}>{n.description}</div>
              <div style={{ fontSize: 11, color: "var(--slate-light)", marginTop: 8 }}>{new Date(n.created_at).toLocaleDateString()}</div>
            </div>
            <button onClick={() => del(n.id)} className="ds-btn ds-btn-danger ds-btn-sm" style={{ marginLeft: 12, flexShrink: 0 }}>Delete</button>
          </div>
        ))}
      </div>
    </div>
  );
}
