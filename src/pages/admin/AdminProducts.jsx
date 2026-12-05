import { useEffect, useState } from "react";
import { Plus, Pencil, Trash2 } from "lucide-react";
import api from "../../services/api";
import { formatPEN } from "../../utils/format";

const empty = { name:"", description:"", price:"", discountPrice:"", stock:0, sku:"", categoryId:"", brandId:"", isFeatured:false, isActive:true, imageUrls:"", specsText:"" };

export default function AdminProducts() {
  const [items, setItems] = useState([]);
  const [cats, setCats] = useState([]);
  const [brands, setBrands] = useState([]);
  const [form, setForm] = useState(empty);
  const [editing, setEditing] = useState(null);
  const [open, setOpen] = useState(false);
  const [err, setErr] = useState("");

  const load = () => { api.get("/admin/products?limit=100").then(r=>setItems(r.data.items||[])); api.get("/admin/categories").then(r=>setCats(r.data.items||[])); api.get("/admin/brands").then(r=>setBrands(r.data.items||[])); };
  useEffect(load, []);

  const save = async (e) => {
    e.preventDefault(); setErr("");
    const payload = {
      ...form,
      price: Number(form.price), discountPrice: form.discountPrice === "" ? null : Number(form.discountPrice),
      stock: Number(form.stock), categoryId: Number(form.categoryId), brandId: Number(form.brandId),
      images: form.imageUrls.split("\n").map(s=>s.trim()).filter(Boolean).map((url,i)=>({url,isPrimary:i===0})),
      specifications: form.specsText.split("\n").map(s=>s.trim()).filter(Boolean).map(line=>{ const [key,...rest]=line.split(":"); return {key:key?.trim(), value:rest.join(":").trim()}; }).filter(s=>s.key&&s.value),
    };
    try {
      if (editing) await api.put(`/admin/products/${editing}`, payload);
      else await api.post("/admin/products", payload);
      setOpen(false); setEditing(null); setForm(empty); load();
    } catch(e){ setErr(e.message); }
  };

  const edit = (p) => {
    setEditing(p.id);
    setForm({ name:p.name, description:p.description, price:p.price, discountPrice:p.discountPrice??"", stock:p.stock, sku:p.sku, categoryId:p.categoryId, brandId:p.brandId, isFeatured:p.isFeatured, isActive:p.isActive, imageUrls:(p.images||[]).map(i=>i.url).join("\n"), specsText:(p.specifications||[]).map(s=>`${s.key}: ${s.value}`).join("\n") });
    setOpen(true);
  };
  const del = async (id) => { if(!confirm("¿Eliminar producto?")) return; await api.delete(`/admin/products/${id}`); load(); };

  return (
    <div>
      <div className="admin-topbar"><h1>Productos</h1><button className="btn btn-primary" onClick={()=>{setForm(empty);setEditing(null);setOpen(true);}}><Plus size={18}/> Nuevo producto</button></div>
      <div className="panel table-wrap"><table><thead><tr><th>Producto</th><th>SKU</th><th>Categoría</th><th>Precio</th><th>Stock</th><th>Estado</th><th></th></tr></thead><tbody>
        {items.map(p => <tr key={p.id}><td style={{fontWeight:600,color:"var(--navy)"}}>{p.name}</td><td>{p.sku}</td><td>{p.category?.name}</td><td>{formatPEN(p.discountPrice ?? p.price)}</td><td>{p.stock}</td><td><span className={`badge ${p.isActive?"badge-green":"badge-red"}`}>{p.isActive?"Activo":"Inactivo"}</span></td><td style={{whiteSpace:"nowrap"}}><button className="btn btn-outline btn-sm" onClick={()=>edit(p)}><Pencil size={14}/></button> <button className="btn btn-danger btn-sm" onClick={()=>del(p.id)}><Trash2 size={14}/></button></td></tr>)}
      </tbody></table></div>

      {open && <div className="modal-backdrop" onClick={()=>setOpen(false)}><form className="modal" onClick={e=>e.stopPropagation()} onSubmit={save}>
        <div className="modal-header"><h2>{editing?"Editar producto":"Nuevo producto"}</h2><button type="button" onClick={()=>setOpen(false)}>✕</button></div>
        {err && <div className="error-msg">{err}</div>}
        <div className="form-grid">
          <div className="form-group"><label className="label">Nombre</label><input className="input" value={form.name} onChange={e=>setForm({...form,name:e.target.value})} required /></div>
          <div className="form-group"><label className="label">SKU</label><input className="input" value={form.sku} onChange={e=>setForm({...form,sku:e.target.value})} required /></div>
          <div className="form-group"><label className="label">Categoría</label><select className="input" value={form.categoryId} onChange={e=>setForm({...form,categoryId:e.target.value})} required><option value="">Seleccionar</option>{cats.map(c=><option key={c.id} value={c.id}>{c.name}</option>)}</select></div>
          <div className="form-group"><label className="label">Marca</label><select className="input" value={form.brandId} onChange={e=>setForm({...form,brandId:e.target.value})} required><option value="">Seleccionar</option>{brands.map(b=><option key={b.id} value={b.id}>{b.name}</option>)}</select></div>
          <div className="form-group"><label className="label">Precio (S/)</label><input className="input" type="number" step="0.01" value={form.price} onChange={e=>setForm({...form,price:e.target.value})} required /></div>
          <div className="form-group"><label className="label">Precio oferta (S/)</label><input className="input" type="number" step="0.01" value={form.discountPrice} onChange={e=>setForm({...form,discountPrice:e.target.value})} /></div>
          <div className="form-group"><label className="label">Stock</label><input className="input" type="number" value={form.stock} onChange={e=>setForm({...form,stock:e.target.value})} /></div>
          <div className="form-group" style={{display:"flex",gap:"1rem",alignItems:"center",paddingTop:"1.8rem"}}><label><input type="checkbox" checked={form.isFeatured} onChange={e=>setForm({...form,isFeatured:e.target.checked})}/> Destacado</label><label><input type="checkbox" checked={form.isActive} onChange={e=>setForm({...form,isActive:e.target.checked})}/> Activo</label></div>
        </div>
        <div className="form-group"><label className="label">Descripción</label><textarea className="input" rows={3} value={form.description} onChange={e=>setForm({...form,description:e.target.value})} required /></div>
        <div className="form-group"><label className="label">Imágenes (una URL por línea)</label><textarea className="input" rows={3} value={form.imageUrls} onChange={e=>setForm({...form,imageUrls:e.target.value})} placeholder="https://..." /></div>
        <div className="form-group"><label className="label">Especificaciones (Clave: Valor por línea)</label><textarea className="input" rows={3} value={form.specsText} onChange={e=>setForm({...form,specsText:e.target.value})} placeholder="RAM: 16 GB" /></div>
        <div style={{display:"flex",gap:".75rem",justifyContent:"flex-end"}}><button type="button" className="btn btn-outline" onClick={()=>setOpen(false)}>Cancelar</button><button className="btn btn-primary">Guardar</button></div>
      </form></div>}
    </div>
  );
}
