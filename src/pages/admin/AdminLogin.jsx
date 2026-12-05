import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { Shield } from "lucide-react";
import { useAuth } from "../../context/AuthContext";

export default function AdminLogin() {
  const { adminLogin } = useAuth();
  const navigate = useNavigate();
  const [form, setForm] = useState({ email: "", password: "" });
  const [err, setErr] = useState("");
  const [loading, setLoading] = useState(false);

  const submit = async (e) => {
    e.preventDefault(); setErr(""); setLoading(true);
    try { await adminLogin(form); navigate("/admin"); }
    catch (e) { setErr(e.message); }
    finally { setLoading(false); }
  };

  return (
    <div className="auth-wrap" style={{ background: "linear-gradient(135deg,#0F172A,#1e3a5f)" }}>
      <form className="auth-card" onSubmit={submit}>
        <div style={{ display:"flex", alignItems:"center", gap:".5rem", marginBottom:"1rem", color:"var(--navy)" }}><Shield color="var(--blue)"/> <strong>Acceso administrativo</strong></div>
        <h1 style={{ fontSize:"1.5rem" }}>Panel ElectroStore</h1>
        <p>Ingresa con tu cuenta de administrador.</p>
        {err && <div className="error-msg">{err}</div>}
        <div className="form-group"><label className="label">Correo</label><input className="input" type="email" value={form.email} onChange={e=>setForm({...form,email:e.target.value})} required /></div>
        <div className="form-group"><label className="label">Contraseña</label><input className="input" type="password" value={form.password} onChange={e=>setForm({...form,password:e.target.value})} required /></div>
        <button className="btn btn-dark" style={{ width:"100%" }} disabled={loading}>{loading ? "Verificando..." : "Ingresar al panel"}</button>
        <p className="muted" style={{ fontSize:".8rem", marginTop:"1rem", textAlign:"center" }}>No incluyas credenciales predeterminadas en el código.</p>
      </form>
    </div>
  );
}
