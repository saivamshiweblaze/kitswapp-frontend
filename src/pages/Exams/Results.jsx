import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import api from "../../api/axios";
import DashboardLayout from "../../components/dashboardlayout";
import "../../design_system.css";

const GRADE_COLORS = { O:"#dcfce7","A+":"#dbeafe",A:"#ede9fe","B+":"#fef9c3",B:"#ffedd5",C:"#fee2e2",D:"#fce7f3",F:"#fee2e2",Ab:"#f1f5f9" };
const GRADE_TEXT   = { O:"#166534","A+":"#1e40af",A:"#5b21b6","B+":"#854d0e",B:"#9a3412",C:"#991b1b",D:"#9d174d",F:"#991b1b",Ab:"#64748b" };

export default function StudentResults() {
  const [data, setData]       = useState(null);
  const [semester, setSemester] = useState(null);
  const navigate = useNavigate();

  useEffect(() => {
    api.get("student/results/").then(r => {
      setData(r.data);
      const sems = Object.keys(r.data.results_by_semester).map(Number).sort();
      if (sems.length) setSemester(sems[sems.length-1]);
    }).catch(() => {});
  }, []);

  const navItems = [
    { label:"← Dashboard", active:false, onClick:()=>navigate("/student/dashboard") },
    { label:"Results",      active:true,  onClick:()=>{} },
  ];

  const semesters = data ? Object.keys(data.results_by_semester).map(Number).sort() : [];
  const results   = semester && data ? data.results_by_semester[semester] || [] : [];
  const semInfo   = semester && data ? data.semester_summary[semester] : null;

  return (
    <DashboardLayout title="My Results" navItems={navItems}>
      {!data && <div className="ds-skeleton" style={{ height:300, borderRadius:18 }}/>}

      {data && semesters.length === 0 && (
        <div style={{ textAlign:"center", padding:"60px 20px" }}>
          <div style={{ fontSize:48, marginBottom:16 }}>📋</div>
          <div style={{ fontFamily:"'Playfair Display',serif", fontSize:22, fontWeight:700, color:"var(--navy)", marginBottom:8 }}>No Results Yet</div>
          <div style={{ fontSize:14, color:"var(--slate)" }}>Results will appear here once the Examination Branch publishes them.</div>
        </div>
      )}

      {data && semesters.length > 0 && (
        <>
          {/* CGPA banner */}
          <div style={{ background:"linear-gradient(135deg,#0a1628,#1a3560)", borderRadius:20, padding:"24px 32px", marginBottom:24, display:"flex", justifyContent:"space-between", alignItems:"center", flexWrap:"wrap", gap:16 }}>
            <div>
              <div style={{ fontSize:12, color:"rgba(255,255,255,.5)", textTransform:"uppercase", letterSpacing:".1em", marginBottom:4 }}>Cumulative GPA</div>
              <div style={{ fontFamily:"'Playfair Display',serif", fontSize:48, fontWeight:700, color:"#c9a84c", lineHeight:1 }}>{data.cgpa}</div>
              <div style={{ fontSize:13, color:"rgba(255,255,255,.5)", marginTop:4 }}>on a 10-point JNTUH scale</div>
            </div>
            <div style={{ display:"flex", gap:16, flexWrap:"wrap" }}>
              {semesters.map(s => {
                const si = data.semester_summary[s];
                return (
                  <div key={s} onClick={() => setSemester(s)}
                    style={{ cursor:"pointer", textAlign:"center", padding:"12px 18px", borderRadius:12,
                      background: semester===s ? "rgba(201,168,76,.2)" : "rgba(255,255,255,.06)",
                      border: semester===s ? "1px solid rgba(201,168,76,.4)" : "1px solid rgba(255,255,255,.08)",
                      transition:"all .2s" }}>
                    <div style={{ fontSize:11, color:"rgba(255,255,255,.5)", marginBottom:4 }}>Sem {s}</div>
                    <div style={{ fontSize:20, fontWeight:700, color: semester===s?"#c9a84c":"white" }}>{si?.sgpa || "—"}</div>
                    <div style={{ fontSize:10, color:"rgba(255,255,255,.4)" }}>SGPA</div>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Semester detail */}
          {semInfo && (
            <div style={{ display:"flex", gap:12, marginBottom:20, flexWrap:"wrap" }}>
              {[
                { label:"SGPA",            val:semInfo.sgpa,           color:"var(--navy)"   },
                { label:"CGPA",            val:semInfo.cgpa,           color:"var(--navy)"   },
                { label:"Total Credits",   val:semInfo.total_credits,  color:"var(--slate)"  },
                { label:"Credits Earned",  val:semInfo.earned_credits, color:"var(--success)"},
              ].map(s => (
                <div key={s.label} style={{ background:"white", border:"1px solid var(--border)", borderRadius:12, padding:"14px 20px", textAlign:"center", minWidth:100 }}>
                  <div style={{ fontFamily:"'Playfair Display',serif", fontSize:26, fontWeight:700, color:s.color }}>{s.val}</div>
                  <div style={{ fontSize:11, color:"var(--slate)", fontWeight:600, textTransform:"uppercase", letterSpacing:".06em", marginTop:2 }}>{s.label}</div>
                </div>
              ))}
            </div>
          )}

          {/* Results table */}
          <div className="ds-table-wrap">
            <table className="ds-table">
              <thead>
                <tr><th>Course</th><th>Subject</th><th>Credits</th><th>Internal (/25)</th><th>External (/75)</th><th>Total (/100)</th><th>Grade</th><th>Points</th><th>Status</th></tr>
              </thead>
              <tbody>
                {results.map((r, i) => (
                  <tr key={i}>
                    <td><span style={{ fontFamily:"monospace", fontWeight:700 }}>{r.course_code}</span></td>
                    <td style={{ fontWeight:500 }}>{r.course_name}</td>
                    <td style={{ textAlign:"center" }}>{r.credits}</td>
                    <td style={{ textAlign:"center" }}>{r.internal}</td>
                    <td style={{ textAlign:"center" }}>{r.external}</td>
                    <td><span style={{ fontFamily:"'Playfair Display',serif", fontSize:20, fontWeight:700, color:"var(--navy)" }}>{r.total}</span></td>
                    <td><span style={{ padding:"4px 12px", borderRadius:12, fontSize:12, fontWeight:700, background:GRADE_COLORS[r.grade]||"#f1f5f9", color:GRADE_TEXT[r.grade]||"#334155" }}>{r.grade}</span></td>
                    <td style={{ textAlign:"center", fontWeight:700 }}>{r.grade_points}</td>
                    <td><span className={"ds-badge "+(r.is_pass?"ds-badge-success":"ds-badge-danger")}>{r.is_pass?"Pass":"Fail"}</span></td>
                  </tr>
                ))}
                {results.length===0 && <tr><td colSpan={9} style={{ padding:20, textAlign:"center", color:"var(--slate)" }}>No results for Semester {semester} yet.</td></tr>}
              </tbody>
            </table>
          </div>
        </>
      )}
    </DashboardLayout>
  );
}
