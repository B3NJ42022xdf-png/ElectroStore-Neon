import { useState } from "react";
import { Link, useSearchParams } from "react-router-dom";
import api from "../services/api";

export default function ForgotPassword() {
  const [params] = useSearchParams();
  const token = params.get("token") || "";
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [msg, setMsg] = useState("");
  const [err, setErr] = useState("");
  const [devUrl, setDevUrl] = useState("");
  const [loading, setLoading] = useState(false);

  const submitEmail = async (e) => {
    e.preventDefault(); setErr(""); setMsg(""); setLoading(true);
    try { const { data } = await api.post("/auth/forgot-password", { email }); setMsg(data.message); setDevUrl(data.devResetUrl || ""); }
    catch (e) { setErr(e.message); } finally { setLoading(false); }
  };

  const submitReset = async (e) => {
    e.preventDefault(); setErr(""); setMsg(""); setLoading(true);
    try { const { data } = await api.post("/auth/reset-password", { token, password }); setMsg(data.message); }
    catch (e) { setErr(e.message); } finally { setLoading(false); }
  };

  return (
    <div className="auth-wrap">
      <form className="auth-card" onSubmit={token ? submitReset : submitEmail}>
        <h1>{token ? "Nueva contraseña" : "Recuperar contraseña"}</h1>
        <p>{token ? "Ingresa tu nueva contraseña." : "Te enviaremos un enlace seguro de recuperación."}</p>
        {err && <div className="error-msg">{err}</div>}
        {msg && <div className="success-msg">{msg}</div>}
        {devUrl && <div className="success-msg">Enlace dev: <a href={devUrl} style={{wordBreak:"break-all"}}>{devUrl}</a></div>}
        {token ? (
          <div className="form-group"><label className="label">Nueva contraseña</label><input className="input" type="password" minLength={8} value={password} onChange={e=>setPassword(e.target.value)} required /></div>
        ) : (
          <div className="form-group"><label className="label">Correo electrónico</label><input className="input" type="email" value={email} onChange={e=>setEmail(e.target.value)} required /></div>
        )}
        <button className="btn btn-primary" style={{ width: "100%" }} disabled={loading}>{loading ? "Procesando..." : token ? "Restablecer contraseña" : "Enviar enlace"}</button>
        <p className="auth-footer"><Link to="/login">Volver a iniciar sesión</Link></p>
      </form>
    </div>
  );
}
