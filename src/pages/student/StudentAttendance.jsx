import { useState, useEffect } from "react";
import api from "../../api/axios";
import DashboardLayout from "../../components/dashboardlayout";
import "../../design_system.css";

export default function StudentAttendance() {
  const [attendance, setAttendance] = useState([]);
  const [error, setError] = useState("");
  useEffect(()=>{ api.get("student/dashboard/").then(r=>setAttendance(r.data.attendance||[])).catch(()=>setError("Failed.")); },[]);
  const navItems = [{label:"← Dashboard",active:false,onClick:()=>window.location.href="/student/dashboard"},{label:"Attendance",active:true,onClick:()=>{}}];
  return (
    <DashboardLayout title="Attendance" navItems={navItems}>
      {error&&<div className="ds-alert ds-alert-error">{error}</div>}
      <div className="ds-table-wrap">
        <table className="ds-table">
          <thead><tr><th>Code</th><th>Subject</th><th>Attendance</th><th>Status</th></tr></thead>
          <tbody>
            {attendance.map(a=>(
              <tr key={a.id}>
                <td><span style={{fontFamily:"monospace",fontWeight:700}}>{a.course_code}</span></td>
                <td>{a.course_name}</td>
                <td>
                  <div style={{display:"flex",alignItems:"center",gap:10}}>
                    <div style={{flex:1,height:8,background:"var(--mist)",borderRadius:4,overflow:"hidden"}}>
                      <div style={{height:"100%",width:a.percentage+"%",background:a.percentage<75?"#dc2626":a.percentage<85?"#d97706":"#059669",borderRadius:4}}/>
                    </div>
                    <span style={{fontWeight:700,color:a.percentage<75?"#dc2626":"var(--navy)",minWidth:44}}>{a.percentage}%</span>
                  </div>
                </td>
                <td><span className={"ds-badge "+(a.percentage<75?"ds-badge-danger":a.percentage<85?"ds-badge-warn":"ds-badge-success")}>{a.percentage<75?"⚠ Critical":a.percentage<85?"Fair":"✓ Good"}</span></td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </DashboardLayout>
  );
}
