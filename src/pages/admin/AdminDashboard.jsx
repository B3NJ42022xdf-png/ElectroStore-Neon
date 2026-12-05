import { useEffect, useState } from "react";
import { Package, Users, ShoppingBag, DollarSign, AlertTriangle } from "lucide-react";
import api from "../../services/api";
import { formatPEN, formatDate } from "../../utils/format";

export default function AdminDashboard() {
  const [data, setData] = useState(null);
  useEffect(() => { api.get("/admin/dashboard").then(r=>setData(r.data)).catch(()=>{}); }, []);
  if (!data) return <p className="muted">Cargando dashboard...</p>;
  const { stats, salesChart, lowStock, recentOrders } = data;
  const max = Math.max(...salesChart.map(d=>d.total), 1);

  const cards = [
    { label: "Productos", value: stats.products, icon: Package, color: "#2563EB", bg: "#DBEAFE" },
    { label: "Clientes", value: stats.customers, icon: Users, color: "#16A34A", bg: "#DCFCE7" },
    { label: "Pedidos", value: stats.orders, icon: ShoppingBag, color: "#F59E0B", bg: "#FEF3C7" },
    { label: "Ingresos", value: formatPEN(stats.revenue), icon: DollarSign, color: "#0F172A", bg: "#E2E8F0" },
  ];

  return (
    <div>
      <div className="admin-topbar"><h1>Dashboard</h1><span className="muted">Resumen real de la tienda</span></div>
      <div className="stats-grid">
        {cards.map(c => <div key={c.label} className="stat-card"><div className="stat-icon" style={{background:c.bg,color:c.color}}><c.icon size={22}/></div><div className="stat-label">{c.label}</div><div className="stat-value" style={{fontSize: typeof c.value==="string"? "1.4rem":"1.75rem"}}>{c.value}</div></div>)}
      </div>

      <div className="admin-grid-2">
        <div className="panel">
          <div className="panel-header"><h2>Ventas últimos 7 días</h2></div>
          <div className="chart-bars">
            {salesChart.map(d => (
              <div key={d.key} className="chart-bar-wrap">
                <div style={{ fontSize: ".65rem", color: "var(--muted)" }}>{d.total > 0 ? formatPEN(d.total).replace("S/\u00a0","S/") : ""}</div>
                <div className="chart-bar" style={{ height: `${Math.max((d.total/max)*160, 4)}px` }} title={formatPEN(d.total)}></div>
                <span>{d.label}</span>
              </div>
            ))}
          </div>
        </div>

        <div className="panel">
          <div className="panel-header"><h2><AlertTriangle size={18} color="var(--amber)" style={{verticalAlign:"middle"}}/> Stock bajo</h2><span className="badge badge-amber">{stats.lowStockCount}</span></div>
          {lowStock.length ? <div style={{display:"grid",gap:".75rem"}}>{lowStock.map(p => (
            <div key={p.id} style={{display:"flex",justifyContent:"space-between",fontSize:".9rem"}}><span style={{color:"var(--navy)"}}>{p.name}</span><span className="badge badge-red">{p.stock} uds.</span></div>
          ))}</div> : <p className="muted">No hay alertas de stock bajo.</p>}
        </div>
      </div>

      <div className="panel">
        <div className="panel-header"><h2>Pedidos recientes</h2></div>
        <div className="table-wrap"><table><thead><tr><th>Pedido</th><th>Cliente</th><th>Fecha</th><th>Estado</th><th>Total</th></tr></thead><tbody>
          {recentOrders.map(o => <tr key={o.id}><td>{o.orderNumber}</td><td>{o.user?.firstName} {o.user?.lastName}</td><td>{formatDate(o.createdAt)}</td><td><span className="badge">{o.status}</span></td><td>{formatPEN(o.total)}</td></tr>)}
        </tbody></table></div>
      </div>
    </div>
  );
}
