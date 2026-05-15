import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import api from "../../api/axios";
import DashboardLayout from "../../components/dashboardlayout";
import "../../design_system.css";

export default function StudentInbox() {
  const [messages, setMessages]   = useState([]);
  const [selected, setSelected]   = useState(null);
  const [box, setBox]             = useState("inbox");
  const [replyBody, setReplyBody] = useState("");
  const [msg, setMsg]             = useState("");
  const navigate = useNavigate();

  const load = () => {
    api.get(`inbox/?box=${box}`).then(r => setMessages(r.data)).catch(() => {});
  };

  useEffect(() => { load(); }, [box]);

  const unread = messages.filter(m => !m.is_read).length;

  const open = async m => {
    setSelected(m); setReplyBody("");
    if (!m.is_read && box === "inbox") {
      await api.patch(`inbox/${m.id}/`);
      load();
    }
  };

  const reply = async () => {
    if (!replyBody.trim()) return;
    await api.post("inbox/", {
      recipient: selected.sender,
      subject: selected.subject,
      body: replyBody,
      parent: selected.id,
    });
    setReplyBody(""); setMsg("Reply sent!"); load();
  };

  const navItems = [
    { label: "← Dashboard", active: false, onClick: () => navigate("/student/dashboard") },
    { label: "Inbox",  active: box==="inbox", onClick: () => { setBox("inbox"); setSelected(null); } },
    { label: "Sent",   active: box==="sent",  onClick: () => { setBox("sent");  setSelected(null); } },
  ];

  return (
    <DashboardLayout title={`Inbox${unread > 0 ? ` (${unread})` : ""}`} navItems={navItems}>
      {msg && <div className="ds-alert ds-alert-success" style={{ marginBottom: 16 }}>{msg}</div>}

      <div style={{ display:"flex", gap:20, height:"calc(100vh - 140px)" }}>
        {/* List */}
        <div style={{ width:320, flexShrink:0, background:"white", borderRadius:14, border:"1px solid var(--border)", overflow:"hidden", display:"flex", flexDirection:"column" }}>
          <div style={{ padding:"14px 16px", borderBottom:"1px solid var(--border)", fontWeight:600, fontSize:14, color:"var(--navy)" }}>
            {box==="inbox" ? "📥 Inbox" : "📤 Sent"}
            {unread > 0 && box==="inbox" && <span className="ds-badge ds-badge-danger" style={{ marginLeft:8 }}>{unread}</span>}
          </div>
          <div style={{ overflowY:"auto", flex:1 }}>
            {messages.length===0 && <div style={{ padding:24, textAlign:"center", color:"var(--slate)", fontSize:13 }}>No messages</div>}
            {messages.map(m => (
              <div key={m.id} onClick={() => open(m)}
                style={{ padding:"14px 16px", borderBottom:"1px solid var(--border)", cursor:"pointer",
                  background: selected?.id===m.id ? "var(--mist)" : !m.is_read&&box==="inbox" ? "#fffbeb" : "white",
                  borderLeft: !m.is_read&&box==="inbox" ? "3px solid var(--gold)" : "3px solid transparent" }}>
                <div style={{ display:"flex", justifyContent:"space-between", marginBottom:3 }}>
                  <span style={{ fontWeight: !m.is_read&&box==="inbox" ? 700 : 500, fontSize:13, color:"var(--navy)" }}>
                    {box==="inbox" ? m.sender_name : m.recipient_name}
                  </span>
                  <span style={{ fontSize:11, color:"var(--slate-light)" }}>{new Date(m.created_at).toLocaleDateString()}</span>
                </div>
                <div style={{ fontSize:13, fontWeight:600, color:"var(--navy)", overflow:"hidden", textOverflow:"ellipsis", whiteSpace:"nowrap" }}>{m.subject}</div>
                <div style={{ fontSize:12, color:"var(--slate)", overflow:"hidden", textOverflow:"ellipsis", whiteSpace:"nowrap" }}>{m.body}</div>
              </div>
            ))}
          </div>
        </div>

        {/* Detail */}
        <div style={{ flex:1, background:"white", borderRadius:14, border:"1px solid var(--border)", overflow:"hidden", display:"flex", flexDirection:"column" }}>
          {!selected ? (
            <div style={{ flex:1, display:"flex", alignItems:"center", justifyContent:"center", flexDirection:"column", gap:12, color:"var(--slate)" }}>
              <div style={{ fontSize:48 }}>📬</div>
              <div style={{ fontSize:14 }}>Select a message to read</div>
            </div>
          ) : (
            <>
              <div style={{ padding:"18px 24px", borderBottom:"1px solid var(--border)" }}>
                <div style={{ fontFamily:"'Playfair Display',serif", fontSize:18, fontWeight:700, color:"var(--navy)", marginBottom:4 }}>{selected.subject}</div>
                <div style={{ fontSize:12, color:"var(--slate)" }}>From <strong>{selected.sender_name}</strong> · {new Date(selected.created_at).toLocaleString()}</div>
              </div>
              <div style={{ flex:1, overflowY:"auto", padding:"20px 24px" }}>
                <div style={{ fontSize:14, lineHeight:1.8, color:"var(--navy)", whiteSpace:"pre-wrap", marginBottom:20 }}>{selected.body}</div>
                {selected.replies?.map(r => (
                  <div key={r.id} style={{ marginBottom:12, padding:"12px 16px", background:"var(--mist)", borderRadius:10, borderLeft:"3px solid var(--gold)" }}>
                    <div style={{ fontSize:11, color:"var(--slate)", marginBottom:4 }}><strong>{r.sender_name}</strong> · {new Date(r.created_at).toLocaleString()}</div>
                    <div style={{ fontSize:13, color:"var(--navy)", whiteSpace:"pre-wrap" }}>{r.body}</div>
                  </div>
                ))}
              </div>
              {box==="inbox" && (
                <div style={{ padding:"16px 24px", borderTop:"1px solid var(--border)", background:"var(--off-white)" }}>
                  <textarea className="ds-textarea" rows={3} value={replyBody} onChange={e=>setReplyBody(e.target.value)}
                    placeholder={`Reply to ${selected.sender_name}…`} style={{ marginBottom:10 }} />
                  <button className="ds-btn ds-btn-primary ds-btn-sm" onClick={reply} disabled={!replyBody.trim()}>↩ Send Reply</button>
                </div>
              )}
            </>
          )}
        </div>
      </div>
    </DashboardLayout>
  );
}
