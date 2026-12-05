import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

export default function Login() {
  const { login } = useAuth();
  const navigate = useNavigate();
  const [form, setForm] = useState({ email: "", password: "" });
  const [err, setErr] = useState("");
  const [loading, setLoading] = useState(false);

  const submit = async (e) => {
    e.preventDefault(); setErr(""); setLoading(true);
    try { await login(form); navigate("/"); }
    catch (e) { setErr(e.message); }
    finally { setLoading(false); }
  };

  return (
    <div className="auth-wrap">
      <form className="auth-card" onSubmit={submit}>
        <h1>Iniciar sesión</h1>
        <p>Bienvenido de vuelta a ElectroStore-Neon.</p>
        {err && <div className="error-msg">{err}</div>}
        <div className="form-group"><label className="label">Correo electrónico</label><input className="input" type="email" value={form.email} onChange={e=>setForm({...form,email:e.target.value})} required /></div>
        <div className="form-group"><label className="label">Contraseña</label><input className="input" type="password" value={form.password} onChange={e=>setForm({...form,password:e.target.value})} required /></div>
        <div style={{ textAlign: "right", marginBottom: "1rem" }}><Link to="/recuperar-contrasena" style={{ color: "var(--blue)", fontSize: ".875rem" }}>¿Olvidaste tu contraseña?</Link></div>
        <button className="btn btn-primary" style={{ width: "100%" }} disabled={loading}>{loading ? "Ingresando..." : "Ingresar"}</button>
        <p className="auth-footer">¿No tienes cuenta? <Link to="/registro">Regístrate</Link></p>
      </form>
    </div>
  );
}
