import { useEffect, useState, useCallback } from "react";
import { useAuth } from "../context/AuthContext";
import api from "../services/api";

export default function Profile() {
  const { user, updateProfile } = useAuth();
  const [profile, setProfile] = useState({ firstName: "", lastName: "", phone: "", avatarUrl: "" });
  const [pwd, setPwd] = useState({ currentPassword: "", newPassword: "" });
  const [addresses, setAddresses] = useState([]);
  const [addr, setAddr] = useState({ label: "", recipient: "", phone: "", line1: "", line2: "", city: "", state: "", postalCode: "", reference: "", isDefault: false });
  const [msg, setMsg] = useState(""); const [err, setErr] = useState("");

  const loadAddresses = useCallback(async () => { try { const r = await api.get("/addresses"); setAddresses(r.data.items||[]); } catch {} }, []);
  useEffect(() => { if (user) { setProfile({ firstName: user.firstName||"", lastName: user.lastName||"", phone: user.phone||"", avatarUrl: user.avatarUrl||"" }); loadAddresses(); } }, [user, loadAddresses]);

  const saveProfile = async (e) => { e.preventDefault(); setErr(""); setMsg(""); try { await updateProfile(profile); setMsg("Perfil actualizado."); } catch(e){ setErr(e.message); } };
  const savePwd = async (e) => { e.preventDefault(); setErr(""); setMsg(""); try { await api.put("/auth/password", pwd); setMsg("Contraseña actualizada."); setPwd({currentPassword:"",newPassword:""}); } catch(e){ setErr(e.message); } };
  const saveAddr = async (e) => { e.preventDefault(); setErr(""); setMsg(""); try { await api.post("/addresses", addr); setAddr({ label:"", recipient:"", phone:"", line1:"", line2:"", city:"", state:"", postalCode:"", reference:"", isDefault:false }); loadAddresses(); setMsg("Dirección agregada."); } catch(e){ setErr(e.message); } };
  const delAddr = async (id) => { if(!confirm("¿Eliminar dirección?")) return; await api.delete(`/addresses/${id}`); loadAddresses(); };

  if (!user) return <div className="container section"><p>Inicia sesión.</p></div>;

  return (
    <div className="section"><div className="container" style={{ display:"grid", gap:"1.5rem" }}>
      <h1 className="section-title">Mi perfil</h1>
      {err && <div className="error-msg">{err}</div>}
      {msg && <div className="success-msg">{msg}</div>}

      <div className="panel">
        <div className="panel-header"><h2>Información personal</h2></div>
        <form onSubmit={saveProfile}>
          <div style={{ display:"flex", gap:"1rem", alignItems:"center", marginBottom:"1rem" }}>
            <div style={{ width:72, height:72, borderRadius:"50%", background:"var(--gray)", overflow:"hidden", display:"grid", placeItems:"center", color:"var(--muted)", fontWeight:700 }}>
              {profile.avatarUrl ? <img src={profile.avatarUrl} alt="Avatar" style={{width:"100%",height:"100%",objectFit:"cover"}} /> : (user.firstName?.[0]||"U")}
            </div>
            <div style={{ flex:1 }}><label className="label">URL de foto de perfil</label><input className="input" value={profile.avatarUrl} onChange={e=>setProfile({...profile,avatarUrl:e.target.value})} placeholder="https://..." /></div>
          </div>
          <div className="form-grid">
            <div className="form-group"><label className="label">Nombre</label><input className="input" value={profile.firstName} onChange={e=>setProfile({...profile,firstName:e.target.value})} /></div>
            <div className="form-group"><label className="label">Apellido</label><input className="input" value={profile.lastName} onChange={e=>setProfile({...profile,lastName:e.target.value})} /></div>
          </div>
          <div className="form-group"><label className="label">Teléfono</label><input className="input" value={profile.phone} onChange={e=>setProfile({...profile,phone:e.target.value})} /></div>
          <button className="btn btn-primary">Guardar perfil</button>
        </form>
      </div>

      <div className="panel">
        <div className="panel-header"><h2>Cambiar contraseña</h2></div>
        <form onSubmit={savePwd} style={{ maxWidth: 480 }}>
          <div className="form-group"><label className="label">Contraseña actual</label><input className="input" type="password" value={pwd.currentPassword} onChange={e=>setPwd({...pwd,currentPassword:e.target.value})} required /></div>
          <div className="form-group"><label className="label">Nueva contraseña</label><input className="input" type="password" minLength={8} value={pwd.newPassword} onChange={e=>setPwd({...pwd,newPassword:e.target.value})} required /></div>
          <button className="btn btn-dark">Actualizar contraseña</button>
        </form>
      </div>

      <div className="panel">
        <div className="panel-header"><h2>Mis direcciones</h2></div>
        <div style={{ display:"grid", gap:"1rem", marginBottom:"1.5rem" }}>
          {addresses.map(a => (
            <div key={a.id} className="card" style={{ padding:"1rem", display:"flex", justifyContent:"space-between", gap:"1rem", alignItems:"center" }}>
              <div>
                <strong style={{ color:"var(--navy)" }}>{a.label || "Dirección"} {a.isDefault && <span className="badge" style={{marginLeft:8}}>Predeterminada</span>}</strong>
                <div className="muted" style={{ fontSize:".9rem" }}>{a.recipient} · {a.phone}</div>
                <div className="muted" style={{ fontSize:".9rem" }}>{a.line1}{a.line2?`, ${a.line2}`:""}, {a.city}, {a.state}{a.postalCode?` ${a.postalCode}`:""}</div>
              </div>
              <button className="btn btn-danger btn-sm" onClick={() => delAddr(a.id)}>Eliminar</button>
            </div>
          ))}
          {!addresses.length && <p className="muted">No tienes direcciones registradas.</p>}
        </div>
        <form onSubmit={saveAddr}>
          <h3 style={{ fontSize:"1rem", color:"var(--navy)", marginBottom:"1rem" }}>Agregar dirección</h3>
          <div className="form-grid">
            <div className="form-group"><label className="label">Etiqueta</label><input className="input" value={addr.label} onChange={e=>setAddr({...addr,label:e.target.value})} placeholder="Casa, Oficina..." /></div>
            <div className="form-group"><label className="label">Destinatario</label><input className="input" value={addr.recipient} onChange={e=>setAddr({...addr,recipient:e.target.value})} required /></div>
            <div className="form-group"><label className="label">Teléfono</label><input className="input" value={addr.phone} onChange={e=>setAddr({...addr,phone:e.target.value})} required /></div>
            <div className="form-group"><label className="label">Ciudad</label><input className="input" value={addr.city} onChange={e=>setAddr({...addr,city:e.target.value})} required /></div>
            <div className="form-group"><label className="label">Dirección</label><input className="input" value={addr.line1} onChange={e=>setAddr({...addr,line1:e.target.value})} required /></div>
            <div className="form-group"><label className="label">Departamento/Estado</label><input className="input" value={addr.state} onChange={e=>setAddr({...addr,state:e.target.value})} required /></div>
          </div>
          <label style={{ display:"flex", gap:".5rem", alignItems:"center", marginBottom:"1rem", fontSize:".925rem" }}><input type="checkbox" checked={addr.isDefault} onChange={e=>setAddr({...addr,isDefault:e.target.checked})} /> Marcar como predeterminada</label>
          <button className="btn btn-primary">Agregar dirección</button>
        </form>
      </div>
    </div></div>
  );
}
