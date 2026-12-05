import { useEffect, useState } from "react";
import api from "../../services/api";
export default function AdminInventory() {
  const [items,setItems]=useState([]); const [movs,setMovs]=useState([]);
  const load=()=>{ api.get("/admin/inventory").then(r=>setItems(r.data.items||[])); api.get("/admin/inventory/movements").then(r=>setMovs(r.data.items||[])); };
  useEffect(load,[]);
  const update=async(p)=>{ const stock=prompt(`Nuevo stock para ${p.name}`, p.stock); if(stock===null) return; try{ await api.patch(`/admin/inventory/${p.id}/stock`,{stock:Number(stock),reason:"Ajuste manual desde panel"}); load(); }catch(e){ alert(e.message); } };
  return <div><div className="admin-topbar"><h1>Inventario</h1><span className="muted">Control de stock y movimientos</span></div>
    <div className="panel table-wrap"><div className="panel-header"><h2>Productos</h2></div><table><thead><tr><th>Producto</th><th>SKU</th><th>Stock</th><th>Estado</th><th></th></tr></thead><tbody>
      {items.map(p=><tr key={p.id}><td style={{fontWeight:600,color:"var(--navy)"}}>{p.name}</td><td>{p.sku}</td><td><span className={`badge ${p.stock<=5?"badge-red":"badge-green"}`}>{p.stock}</span></td><td>{p.stock<=5?"Stock bajo":"OK"}</td><td><button className="btn btn-outline btn-sm" onClick={()=>update(p)}>Ajustar stock</button></td></tr>)}
    </tbody></table></div>
    <div className="panel table-wrap"><div className="panel-header"><h2>Movimientos recientes</h2></div><table><thead><tr><th>Fecha</th><th>Producto</th><th>Tipo</th><th>Cantidad</th><th>Motivo</th></tr></thead><tbody>
      {movs.map(m=><tr key={m.id}><td>{new Date(m.createdAt).toLocaleString("es-PE")}</td><td>{m.product?.name}</td><td><span className="badge">{m.type}</span></td><td style={{color:m.quantity<0?"var(--red)":"var(--green)",fontWeight:600}}>{m.quantity>0?`+${m.quantity}`:m.quantity}</td><td>{m.reason||"-"}</td></tr>)}
    </tbody></table></div>
  </div>;
}
