import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { Package } from "lucide-react";
import api from "../services/api";
import { formatPEN, formatDate } from "../utils/format";

export default function Orders() {
  const [items, setItems] = useState([]);
  useEffect(() => { api.get("/orders/mine").then(r=>setItems(r.data.items||[])).catch(()=>{}); }, []);

  return (
    <div className="section"><div className="container">
      <h1 className="section-title">Mis pedidos</h1>
      <p className="section-sub">Historial y seguimiento de tus compras.</p>
      {items.length === 0 ? <div className="empty card"><Package size={48}/><p>No tienes pedidos todavía.</p><Link to="/catalogo" className="btn btn-primary" style={{marginTop:"1rem"}}>Ver catálogo</Link></div> :
        <div style={{ display:"grid", gap:"1rem" }}>
          {items.map(o => (
            <div key={o.id} className="card" style={{ padding:"1.5rem" }}>
              <div style={{ display:"flex", justifyContent:"space-between", gap:"1rem", flexWrap:"wrap", marginBottom:"1rem" }}>
                <div><strong style={{ color:"var(--navy)" }}>{o.orderNumber}</strong><div className="muted" style={{ fontSize:".85rem" }}>{formatDate(o.createdAt)}</div></div>
                <div style={{ textAlign:"right" }}>
                  <div style={{ fontWeight:800, color:"var(--navy)", fontSize:"1.1rem" }}>{formatPEN(o.total)}</div>
                  <span className="badge">{o.status}</span>
                </div>
              </div>
              <div className="muted" style={{ fontSize:".9rem" }}>{o.items?.length || 0} producto(s) · Pago: {o.paymentStatus === "DEMO_CONFIRMADO" ? "Demostración confirmado" : o.paymentStatus}</div>
            </div>
          ))}
        </div>
      }
    </div></div>
  );
}
