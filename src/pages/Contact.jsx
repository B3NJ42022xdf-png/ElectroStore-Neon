import { useState } from "react";
import { Mail, Phone, MapPin, Send } from "lucide-react";
import api from "../services/api";

export default function Contact() {
  const [form, setForm] = useState({ name: "", email: "", subject: "", message: "" });
  const [msg, setMsg] = useState(""); const [err, setErr] = useState(""); const [loading, setLoading] = useState(false);
  const submit = async (e) => { e.preventDefault(); setErr(""); setMsg(""); setLoading(true); try { const {data}=await api.post("/contact", form); setMsg(data.message); setForm({name:"",email:"",subject:"",message:""}); } catch(e){ setErr(e.message); } finally { setLoading(false); } };
  return (
    <div className="section">
      <div className="container" style={{ display: "grid", gridTemplateColumns: "1fr 1.2fr", gap: "2rem" }}>
        <div>
          <h1 className="section-title">Contáctanos</h1>
          <p className="section-sub">Estamos aquí para ayudarte con tu compra tecnológica.</p>
          <div className="card" style={{ padding: "1.5rem", display: "grid", gap: "1rem" }}>
            <div style={{ display:"flex", gap:".75rem" }}><MapPin color="var(--blue)"/><div><strong style={{color:"var(--navy)"}}>Dirección</strong><p className="muted">Lima, Perú</p></div></div>
            <div style={{ display:"flex", gap:".75rem" }}><Phone color="var(--blue)"/><div><strong style={{color:"var(--navy)"}}>Teléfono</strong><p className="muted">+51 999 999 999</p></div></div>
            <div style={{ display:"flex", gap:".75rem" }}><Mail color="var(--blue)"/><div><strong style={{color:"var(--navy)"}}>Correo</strong><p className="muted">soporte@electrostore.pe</p></div></div>
          </div>
        </div>
        <form className="card" style={{ padding: "2rem" }} onSubmit={submit}>
          {err && <div className="error-msg">{err}</div>}
          {msg && <div className="success-msg">{msg}</div>}
          <div className="form-grid">
            <div className="form-group"><label className="label">Nombre</label><input className="input" value={form.name} onChange={e=>setForm({...form,name:e.target.value})} required /></div>
            <div className="form-group"><label className="label">Correo</label><input className="input" type="email" value={form.email} onChange={e=>setForm({...form,email:e.target.value})} required /></div>
          </div>
          <div className="form-group"><label className="label">Asunto</label><input className="input" value={form.subject} onChange={e=>setForm({...form,subject:e.target.value})} /></div>
          <div className="form-group"><label className="label">Mensaje</label><textarea className="input" rows={5} value={form.message} onChange={e=>setForm({...form,message:e.target.value})} required /></div>
          <button className="btn btn-primary" disabled={loading}><Send size={18}/> {loading?"Enviando...":"Enviar mensaje"}</button>
        </form>
      </div>
    </div>
  );
}
