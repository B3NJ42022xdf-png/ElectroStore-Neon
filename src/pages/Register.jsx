import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

export default function Register() {
  const { register } = useAuth();
  const navigate = useNavigate();
  const [form, setForm] = useState({ firstName: "", lastName: "", email: "", phone: "", password: "" });
  const [err, setErr] = useState("");
  const [loading, setLoading] = useState(false);

  const submit = async (e) => {
    e.preventDefault(); setErr(""); setLoading(true);
    try { await register(form); navigate("/"); }
    catch (e) { setErr(e.message); }
    finally { setLoading(false); }
  };

  return (
    <div className="auth-wrap">
      <form className="auth-card" onSubmit={submit} style={{ width: "min(560px,100%)" }}>
        <h1>Crear cuenta</h1>
        <p>Únete a ElectroStore-Neon y disfruta una experiencia moderna.</p>
        {err && <div className="error-msg">{err}</div>}
        <div className="form-grid">
          <div className="form-group"><label className="label">Nombre</label><input className="input" value={form.firstName} onChange={e=>setForm({...form,firstName:e.target.value})} required /></div>
          <div className="form-group"><label className="label">Apellido</label><input className="input" value={form.lastName} onChange={e=>setForm({...form,lastName:e.target.value})} required /></div>
        </div>
        <div className="form-group"><label className="label">Correo electrónico</label><input className="input" type="email" value={form.email} onChange={e=>setForm({...form,email:e.target.value})} required /></div>
        <div className="form-group"><label className="label">Teléfono (opcional)</label><input className="input" value={form.phone} onChange={e=>setForm({...form,phone:e.target.value})} /></div>
        <div className="form-group"><label className="label">Contraseña</label><input className="input" type="password" minLength={8} value={form.password} onChange={e=>setForm({...form,password:e.target.value})} required /></div>
        <button className="btn btn-primary" style={{ width: "100%" }} disabled={loading}>{loading ? "Creando cuenta..." : "Registrarme"}</button>
        <p className="auth-footer">¿Ya tienes cuenta? <Link to="/login">Inicia sesión</Link></p>
      </form>
    </div>
  );
}
