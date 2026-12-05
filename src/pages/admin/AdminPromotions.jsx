import { useEffect, useState } from "react";
import { Plus, Pencil, Trash2 } from "lucide-react";
import api from "../../services/api";
const empty={name:"",description:"",type:"PORCENTAJE",value:"",startsAt:"",endsAt:"",isActive:true,productId:"",bannerUrl:""};
export default function AdminPromotions() {
  const [items,setItems]=useState([]); const [products,setProducts]=useState([]); const [form,setForm]=useState(empty); const [editing,setEditing]=useState(null); const [open,setOpen]=useState(false); const [err,setErr]=useState("");
  const load=()=>{ api.get("/admin/promotions").then(r=>setItems(r.data.items||[])); api.get("/admin/products?limit=100").then(r=>setProducts(r.data.items||[])); };
  useEffect(load,[]);
  const save=async(e)=>{e.preventDefault();setErr("");const payload={...form,value:Number(form.value),productId:form.productId?Number(form.productId):null}; try{ if(editing) await api.put(`/admin/promotions/${editing}`,payload); else await api.post("/admin/promotions",payload); setOpen(false); setForm(empty); setEditing(null); load(); }catch(e){ setErr(e.message); } };
  const edit=(p)=>{ setEditing(p.id); setForm({name:p.name,description:p.description||"",type:p.type,value:p.value,startsAt:p.startsAt?.slice(0,16),endsAt:p.endsAt?.slice(0,16),isActive:p.isActive,productId:p.productId||"",bannerUrl:p.bannerUrl||""}); setOpen(true); };
  const del=async(id)=>{ if(!confirm("¿Eliminar promoción?"))return; await api.delete(`/admin/promotions/${id}`); load(); };
  return <div><div className="admin-topbar"><h1>Promociones</h1><button className="btn btn-primary" onClick={()=>{setForm(empty);setEditing(null);setOpen(true);}}><Plus size={18}/> Nueva</button></div>
    <div className="panel table-wrap"><table><thead><tr><th>Nombre</th><th>Tipo</th><th>Valor</th><th>Vigencia</th><th>Estado</th><th></th></tr></thead><tbody>
      {items.map(p=><tr key={p.id}><td style={{fontWeight:600,color:"var(--navy)"}}>{p.name}</td><td>{p.type}</td><td>{p.type==="PORCENTAJE"?`${p.value}%`:`S/ ${p.value}`}</td><td style={{fontSize:".85rem"}}>{new Date(p.startsAt).toLocaleDateString("es-PE")} - {new Date(p.endsAt).toLocaleDateString("es-PE")}</td><td><span className={`badge ${p.isActive?"badge-green":"badge-red"}`}>{p.isActive?"Activa":"Inactiva"}</span></td><td><button className="btn btn-outline btn-sm" onClick={()=>edit(p)}><Pencil size={14}/></button> <button className="btn btn-danger btn-sm" onClick={()=>del(p.id)}><Trash2 size={14}/></button></td></tr>)}
    </tbody></table></div>
    {open && <div className="modal-backdrop" onClick={()=>setOpen(false)}><form className="modal" onClick={e=>e.stopPropagation()} onSubmit={save}>
      <div className="modal-header"><h2>{editing?"Editar":"Nueva"} promoción</h2><button type="button" onClick={()=>setOpen(false)}>✕</button></div>
      {err && <div className="error-msg">{err}</div>}
      <div className="form-grid">
        <div className="form-group"><label className="label">Nombre</label><input className="input" value={form.name} onChange={e=>setForm({...form,name:e.target.value})} required/></div>
        <div className="form-group"><label className="label">Tipo</label><select className="input" value={form.type} onChange={e=>setForm({...form,type:e.target.value})}><option value="PORCENTAJE">Porcentaje</option><option value="MONTO_FIJO">Monto fijo</option></select></div>
        <div className="form-group"><label className="label">Valor</label><input className="input" type="number" step="0.01" value={form.value} onChange={e=>setForm({...form,value:e.target.value})} required/></div>
        <div className="form-group"><label className="label">Producto (opcional)</label><select className="input" value={form.productId} onChange={e=>setForm({...form,productId:e.target.value})}><option value="">General</option>{products.map(p=><option key={p.id} value={p.id}>{p.name}</option>)}</select></div>
        <div className="form-group"><label className="label">Inicio</label><input className="input" type="datetime-local" value={form.startsAt} onChange={e=>setForm({...form,startsAt:e.target.value})} required/></div>
        <div className="form-group"><label className="label">Fin</label><input className="input" type="datetime-local" value={form.endsAt} onChange={e=>setForm({...form,endsAt:e.target.value})} required/></div>
      </div>
      <div className="form-group"><label className="label">Descripción</label><textarea className="input" value={form.description} onChange={e=>setForm({...form,description:e.target.value})}/></div>
      <label style={{display:"flex",gap:".5rem",marginBottom:"1rem"}}><input type="checkbox" checked={form.isActive} onChange={e=>setForm({...form,isActive:e.target.checked})}/> Activa</label>
      <div style={{display:"flex",gap:".5rem",justifyContent:"flex-end"}}><button type="button" className="btn btn-outline" onClick={()=>setOpen(false)}>Cancelar</button><button className="btn btn-primary">Guardar</button></div>
    </form></div>}
  </div>;
}
