import { useEffect, useState } from "react";
import { Plus, Pencil, Trash2 } from "lucide-react";
import api from "../../services/api";
const empty = { name:"", description:"", imageUrl:"", isActive:true };
export default function AdminCategories() {
  const [items,setItems]=useState([]); const [form,setForm]=useState(empty); const [editing,setEditing]=useState(null); const [open,setOpen]=useState(false); const [err,setErr]=useState("");
  const load=()=>api.get("/admin/categories").then(r=>setItems(r.data.items||[]));
  useEffect(load,[]);
  const save=async(e)=>{e.preventDefault();setErr("");try{ if(editing) await api.put(`/admin/categories/${editing}`,form); else await api.post("/admin/categories",form); setOpen(false); setForm(empty); setEditing(null); load(); }catch(e){ setErr(e.message); }};
  const edit=(c)=>{setEditing(c.id);setForm({name:c.name,description:c.description||"",imageUrl:c.imageUrl||"",isActive:c.isActive});setOpen(true);};
  const del=async(id)=>{if(!confirm("¿Eliminar categoría?"))return;try{await api.delete(`/admin/categories/${id}`);load();}catch(e){alert(e.message);}};
  return <div><div className="admin-topbar"><h1>Categorías</h1><button className="btn btn-primary" onClick={()=>{setForm(empty);setEditing(null);setOpen(true);}}><Plus size={18}/> Nueva</button></div>
    <div className="panel table-wrap"><table><thead><tr><th>Nombre</th><th>Productos</th><th>Estado</th><th></th></tr></thead><tbody>
      {items.map(c=><tr key={c.id}><td style={{fontWeight:600,color:"var(--navy)"}}>{c.name}</td><td>{c._count?.products ?? 0}</td><td><span className={`badge ${c.isActive?"badge-green":"badge-red"}`}>{c.isActive?"Activa":"Inactiva"}</span></td><td><button className="btn btn-outline btn-sm" onClick={()=>edit(c)}><Pencil size={14}/></button> <button className="btn btn-danger btn-sm" onClick={()=>del(c.id)}><Trash2 size={14}/></button></td></tr>)}
    </tbody></table></div>
    {open && <div className="modal-backdrop" onClick={()=>setOpen(false)}><form className="modal" style={{maxWidth:560}} onClick={e=>e.stopPropagation()} onSubmit={save}>
      <div className="modal-header"><h2>{editing?"Editar":"Nueva"} categoría</h2><button type="button" onClick={()=>setOpen(false)}>✕</button></div>
      {err && <div className="error-msg">{err}</div>}
      <div className="form-group"><label className="label">Nombre</label><input className="input" value={form.name} onChange={e=>setForm({...form,name:e.target.value})} required/></div>
      <div className="form-group"><label className="label">Descripción</label><textarea className="input" value={form.description} onChange={e=>setForm({...form,description:e.target.value})}/></div>
      <div className="form-group"><label className="label">URL imagen</label><input className="input" value={form.imageUrl} onChange={e=>setForm({...form,imageUrl:e.target.value})}/></div>
      <label style={{display:"flex",gap:".5rem",marginBottom:"1rem"}}><input type="checkbox" checked={form.isActive} onChange={e=>setForm({...form,isActive:e.target.checked})}/> Activa</label>
      <div style={{display:"flex",gap:".5rem",justifyContent:"flex-end"}}><button type="button" className="btn btn-outline" onClick={()=>setOpen(false)}>Cancelar</button><button className="btn btn-primary">Guardar</button></div>
    </form></div>}
  </div>;
}
