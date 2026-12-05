import { useEffect, useState } from "react";
import api from "../../services/api";
import { formatPEN } from "../../utils/format";
export default function AdminReports() {
  const [report,setReport]=useState(null);
  useEffect(()=>{ api.get("/admin/reports").then(r=>setReport(r.data.report)).catch(()=>{}); },[]);
  if(!report) return <p className="muted">Cargando reportes...</p>;
  const max = Math.max(...report.monthlySales.map(m=>m.total),1);
  return <div><div className="admin-topbar"><h1>Reportes de ventas</h1></div>
    <div className="stats-grid" style={{gridTemplateColumns:"repeat(3,1fr)"}}>
      <div className="stat-card"><div className="stat-label">Ingresos totales</div><div className="stat-value" style={{fontSize:"1.5rem"}}>{formatPEN(report.totalRevenue)}</div></div>
      <div className="stat-card"><div className="stat-label">Pedidos completados/no cancelados</div><div className="stat-value">{report.totalOrders}</div></div>
      <div className="stat-card"><div className="stat-label">Estados</div><div style={{fontSize:".85rem",marginTop:".5rem"}}>{report.ordersByStatus.map(s=><div key={s.status} style={{display:"flex",justifyContent:"space-between"}}><span>{s.status}</span><strong>{s._count._all}</strong></div>)}</div></div>
    </div>
    <div className="admin-grid-2">
      <div className="panel"><div className="panel-header"><h2>Ventas mensuales</h2></div><div className="chart-bars">{report.monthlySales.map(m=><div key={m.month} className="chart-bar-wrap"><div style={{fontSize:".65rem",color:"var(--muted)"}}>{formatPEN(m.total)}</div><div className="chart-bar" style={{height:`${Math.max((m.total/max)*160,4)}px`}}></div><span>{m.month}</span></div>)}</div></div>
      <div className="panel"><div className="panel-header"><h2>Top productos</h2></div>{report.topProducts.map(p=><div key={p.productId} style={{display:"flex",justifyContent:"space-between",padding:".5rem 0",borderBottom:"1px solid var(--gray-2)"}}><span style={{color:"var(--navy)"}}>{p.productName}</span><span className="muted">{p._sum.quantity} uds · {formatPEN(p._sum.lineTotal)}</span></div>)}</div>
    </div>
  </div>;
}
