import { useEffect, useState } from "react";
import api from "../../services/api";
import { formatPEN, formatDate } from "../../utils/format";
const statuses=["PENDIENTE","PAGADO","PREPARANDO","ENVIADO","ENTREGADO","CANCELADO"];
export default function AdminOrders() {
  const [items,setItems]=useState([]);
  const load=()=>api.get("/admin/orders").then(r=>setItems(r.data.items||[]));
  useEffect(load,[]);
  const update=async(id,status)=>{ try { await api.patch(`/admin/orders/${id}/status`,{status}); } catch(e) { alert(e.message); } load(); };
  return <div><div className="admin-topbar"><h1>Pedidos</h1></div>
    <div className="panel table-wrap"><table><thead><tr><th>Pedido</th><th>Cliente</th><th>Fecha</th><th>Total</th><th>Estado</th></tr></thead><tbody>
      {items.map(o=><tr key={o.id}><td style={{fontWeight:600,color:"var(--navy)"}}>{o.orderNumber}</td><td>{o.user?.firstName} {o.user?.lastName}<div className="muted" style={{fontSize:".75rem"}}>{o.user?.email}</div></td><td>{formatDate(o.createdAt)}</td><td>{formatPEN(o.total)}</td><td><select className="input" style={{padding:".4rem .5rem",fontSize:".85rem"}} disabled={["CANCELADO","ENTREGADO"].includes(o.status)} value={o.status} onChange={e=>update(o.id,e.target.value)}>{statuses.filter(s=>o.status!=="ENVIADO" || ["ENVIADO","ENTREGADO"].includes(s)).map(s=><option key={s} value={s}>{s}</option>)}</select></td></tr>)}
    </tbody></table></div>
  </div>;
}
