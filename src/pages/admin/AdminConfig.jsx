import { useEffect, useState } from "react";
import api from "../../services/api";
export default function AdminConfig() {
  const [cfg,setCfg]=useState({storeName:"",currency:"PEN",supportEmail:"",phone:"",address:""});
  const [msg,setMsg]=useState("");
  useEffect(()=>{ api.get("/admin/config").then(r=>setCfg(r.data.config)); },[]);
  const save=async(e)=>{ e.preventDefault(); const {data}=await api.put("/admin/config",cfg); setCfg(data.config); setMsg("Configuración guardada."); setTimeout(()=>setMsg(""),2000); };
  return <div><div className="admin-topbar"><h1>Configuración de la tienda</h1></div>
    <form className="panel" style={{maxWidth:720}} onSubmit={save}>
      {msg && <div className="success-msg">{msg}</div>}
      <div className="form-group"><label className="label">Nombre de la tienda</label><input className="input" value={cfg.storeName||""} onChange={e=>setCfg({...cfg,storeName:e.target.value})}/></div>
      <div className="form-grid">
        <div className="form-group"><label className="label">Moneda</label><input className="input" value={cfg.currency||"PEN"} onChange={e=>setCfg({...cfg,currency:e.target.value})}/></div>
        <div className="form-group"><label className="label">Teléfono</label><input className="input" value={cfg.phone||""} onChange={e=>setCfg({...cfg,phone:e.target.value})}/></div>
      </div>
      <div className="form-group"><label className="label">Correo de soporte</label><input className="input" value={cfg.supportEmail||""} onChange={e=>setCfg({...cfg,supportEmail:e.target.value})}/></div>
      <div className="form-group"><label className="label">Dirección</label><input className="input" value={cfg.address||""} onChange={e=>setCfg({...cfg,address:e.target.value})}/></div>
      <button className="btn btn-primary">Guardar configuración</button>
    </form>
  </div>;
}
