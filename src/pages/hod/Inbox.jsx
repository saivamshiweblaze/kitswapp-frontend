import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import api from "../../api/axios";
import DashboardLayout from "../../components/dashboardlayout";
import "../../design_system.css";

export default function HODInbox() {
  const [messages, setMessages]   = useState([]);
  const [selected, setSelected]   = useState(null);
  const [box, setBox]             = useState("inbox");
  const [users, setUsers]         = useState([]);
  const [compose, setCompose]     = useState(false);
  const [composeForm, setForm]    = useState({ recipient: "", subject: "", body: "" });
  const [replyBody, setReplyBody] = useState("");
  const [msg, setMsg]             = useState("");
  const navigate = useNavigate();

  const load = () => {
    api.get(`inbox/?box=${box}`).then(r => setMessages(r.data)).catch(() => {});
  };

  useEffect(() => { load(); }, [box]);

  useEffect(() => {
    api.get("inbox/users/").then(r => setUsers(r.data)).catch(() => {});
  }, []);

  const unread = messages.filter(m => !m.is_read).length;

  const open = async m => {
    setSelected(m);
    setReplyBody("");
    if (!m.is_read && box === "inbox") {
      await api.patch(`inbox/${m.id}/`);
      load();
    }
  };

  const send = async e => {
    e.preventDefault();
    try {
      await api.post("inbox/", composeForm);
      setCompose(false);
      setForm({ recipient: "", subject: "", body: "" });
      setMsg("Message sent!");
      load();
    } catch { setMsg("Failed to send."); }
  };

  const reply = async () => {
    if (!replyBody.trim()) return;
    await api.post("inbox/", {
      recipient: selected.sender,
      subject: selected.subject,
      body: replyBody,
      parent: selected.id,
    });
    setReplyBody("");
    setMsg("Reply sent!");
    load();
  };

  const del = async id => {
    await api.delete(`inbox/${id}/`);
    setSelected(null);
    load();
  };

  const navItems = [
    { label: "← Dashboard", active: false, onClick: () => navigate("/hod/dashboard") },
    { label: "Inbox",       active: box === "inbox", onClick: () => { setBox("inbox"); setSelected(null); } },
    { label: "Sent",        active: box === "sent",  onClick: () => { setBox("sent");  setSelected(null); } },
  ];

  return (
    <DashboardLayout title={`Inbox ${unread > 0 ? `(${unread})` : ""}`} navItems={navItems}>
      {msg && <div className="ds-alert ds-alert-success" style={{ marginBottom: 16 }}>{msg}</div>}

      <div style={{ display: "flex", gap: 20, height: "calc(100vh - 140px)" }}>
        {/* Message list */}
        <div style={{ width: 340, flexShrink: 0, background: "white", borderRadius: 14, border: "1px solid var(--border)", overflow: "hidden", display: "flex", flexDirection: "column" }}>
          <div style={{ padding: "14px 16px", borderBottom: "1px solid var(--border)", display: "flex", justifyContent: "space-between", alignItems: "center" }}>
            <div style={{ fontWeight: 600, fontSize: 14, color: "var(--navy)" }}>
              {box === "inbox" ? "📥 Inbox" : "📤 Sent"}
              {unread > 0 && box === "inbox" && <span className="ds-badge ds-badge-danger" style={{ marginLeft: 8 }}>{unread}</span>}
            </div>
            <button className="ds-btn ds-btn-gold ds-btn-sm" onClick={() => setCompose(true)}>✍ Compose</button>
          </div>
          <div style={{ overflowY: "auto", flex: 1 }}>
            {messages.length === 0 && <div style={{ padding: 24, textAlign: "center", color: "var(--slate)", fontSize: 13 }}>No messages</div>}
            {messages.map(m => (
              <div key={m.id} onClick={() => open(m)}
                style={{ padding: "14px 16px", borderBottom: "1px solid var(--border)", cursor: "pointer",
                  background: selected?.id === m.id ? "var(--mist)" : !m.is_read && box === "inbox" ? "#fffbeb" : "white",
                  borderLeft: !m.is_read && box === "inbox" ? "3px solid var(--gold)" : "3px solid transparent" }}>
                <div style={{ display: "flex", justifyContent: "space-between", marginBottom: 3 }}>
                  <span style={{ fontWeight: !m.is_read && box === "inbox" ? 700 : 500, fontSize: 13, color: "var(--navy)" }}>
                    {box === "inbox" ? m.sender_name : m.recipient_name}
                    <span style={{ fontSize: 10, marginLeft: 6, color: "var(--slate-light)", textTransform: "capitalize" }}>({box === "inbox" ? m.sender_role : "you"})</span>
                  </span>
                  <span style={{ fontSize: 11, color: "var(--slate-light)" }}>{new Date(m.created_at).toLocaleDateString()}</span>
                </div>
                <div style={{ fontSize: 13, fontWeight: 600, color: "var(--navy)", marginBottom: 2, overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>{m.subject}</div>
                <div style={{ fontSize: 12, color: "var(--slate)", overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>{m.body}</div>
                {m.replies?.length > 0 && <div style={{ fontSize: 11, color: "var(--slate-light)", marginTop: 4 }}>💬 {m.replies.length} reply</div>}
              </div>
            ))}
          </div>
        </div>

        {/* Message detail */}
        <div style={{ flex: 1, background: "white", borderRadius: 14, border: "1px solid var(--border)", overflow: "hidden", display: "flex", flexDirection: "column" }}>
          {!selected && !compose && (
            <div style={{ flex: 1, display: "flex", alignItems: "center", justifyContent: "center", flexDirection: "column", gap: 12, color: "var(--slate)" }}>
              <div style={{ fontSize: 48 }}>📬</div>
              <div style={{ fontSize: 14 }}>Select a message to read</div>
              <button className="ds-btn ds-btn-gold" onClick={() => setCompose(true)}>✍ Compose New Message</button>
            </div>
          )}

          {/* Compose */}
          {compose && (
            <div style={{ padding: 28, overflowY: "auto", flex: 1 }}>
              <div style={{ display: "flex", justifyContent: "space-between", marginBottom: 20 }}>
                <div style={{ fontFamily: "'Playfair Display',serif", fontSize: 20, fontWeight: 700, color: "var(--navy)" }}>New Message</div>
                <button className="ds-btn ds-btn-ghost ds-btn-sm" onClick={() => setCompose(false)}>✕ Cancel</button>
              </div>
              <form onSubmit={send} className="ds-form">
                <div>
                  <label className="ds-label">To</label>
                  <select className="ds-select" value={composeForm.recipient} onChange={e => setForm({ ...composeForm, recipient: e.target.value })} required>
                    <option value="">Select recipient</option>
                    {users.map(u => <option key={u.id} value={u.id}>{u.username} ({u.role})</option>)}
                  </select>
                </div>
                <div>
                  <label className="ds-label">Subject</label>
                  <input className="ds-input" value={composeForm.subject} onChange={e => setForm({ ...composeForm, subject: e.target.value })} required placeholder="Subject" />
                </div>
                <div>
                  <label className="ds-label">Message</label>
                  <textarea className="ds-textarea" rows={6} value={composeForm.body} onChange={e => setForm({ ...composeForm, body: e.target.value })} required placeholder="Write your message…" />
                </div>
                <div style={{ display: "flex", gap: 10 }}>
                  <button className="ds-btn ds-btn-primary" type="submit">📤 Send</button>
                  <button className="ds-btn ds-btn-ghost" type="button" onClick={() => setCompose(false)}>Cancel</button>
                </div>
              </form>
            </div>
          )}

          {/* Message detail */}
          {selected && !compose && (
            <div style={{ display: "flex", flexDirection: "column", height: "100%" }}>
              <div style={{ padding: "18px 24px", borderBottom: "1px solid var(--border)", display: "flex", justifyContent: "space-between", alignItems: "flex-start" }}>
                <div>
                  <div style={{ fontFamily: "'Playfair Display',serif", fontSize: 18, fontWeight: 700, color: "var(--navy)", marginBottom: 4 }}>{selected.subject}</div>
                  <div style={{ fontSize: 12, color: "var(--slate)" }}>
                    From <strong>{selected.sender_name}</strong> ({selected.sender_role}) · {new Date(selected.created_at).toLocaleString()}
                  </div>
                </div>
                <button onClick={() => del(selected.id)} className="ds-btn ds-btn-danger ds-btn-sm">🗑 Delete</button>
              </div>

              <div style={{ flex: 1, overflowY: "auto", padding: "20px 24px" }}>
                <div style={{ fontSize: 14, lineHeight: 1.8, color: "var(--navy)", whiteSpace: "pre-wrap", marginBottom: 24 }}>{selected.body}</div>

                {/* Replies */}
                {selected.replies?.map(r => (
                  <div key={r.id} style={{ marginBottom: 16, padding: "14px 18px", background: "var(--mist)", borderRadius: 10, borderLeft: "3px solid var(--gold)" }}>
                    <div style={{ fontSize: 12, color: "var(--slate)", marginBottom: 6 }}>
                      <strong>{r.sender_name}</strong> · {new Date(r.created_at).toLocaleString()}
                    </div>
                    <div style={{ fontSize: 13, color: "var(--navy)", whiteSpace: "pre-wrap" }}>{r.body}</div>
                  </div>
                ))}
              </div>

              {/* Reply box */}
              <div style={{ padding: "16px 24px", borderTop: "1px solid var(--border)", background: "var(--off-white)" }}>
                <textarea className="ds-textarea" rows={3} value={replyBody} onChange={e => setReplyBody(e.target.value)}
                  placeholder={`Reply to ${selected.sender_name}…`} style={{ marginBottom: 10 }} />
                <button className="ds-btn ds-btn-primary ds-btn-sm" onClick={reply} disabled={!replyBody.trim()}>↩ Send Reply</button>
              </div>
            </div>
          )}
        </div>
      </div>
    </DashboardLayout>
  );
}
