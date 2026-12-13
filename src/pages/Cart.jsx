import { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { Trash2, ShoppingBag } from "lucide-react";
import { useShop } from "../context/ShopContext";
import { useAuth } from "../context/AuthContext";
import api from "../services/api";
import { formatPEN } from "../utils/format";

export default function Cart() {
  const { user } = useAuth();
  const { cart, updateCartItem, removeCartItem, loadCart } = useShop();
  const [addresses, setAddresses] = useState([]);
  const [addressId, setAddressId] = useState("");
  const [notes, setNotes] = useState("");
  const [msg, setMsg] = useState("");
  const [err, setErr] = useState("");
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();

  useEffect(() => { if (user) api.get("/addresses").then(r => { setAddresses(r.data.items||[]); const def = (r.data.items||[]).find(a=>a.isDefault); if(def) setAddressId(String(def.id)); }).catch(()=>{}); }, [user]);

  if (!user) return <div className="container section empty card"><ShoppingBag size={48}/><p>Inicia sesión para ver tu carrito.</p><Link to="/login" className="btn btn-primary" style={{marginTop:"1rem"}}>Ingresar</Link></div>;

  const items = cart?.items || [];
  const subtotal = items.reduce((s, i) => s + Number(i.product.discountPrice ?? i.product.price) * i.quantity, 0);
  const shipping = subtotal >= 500 || subtotal === 0 ? 0 : 19.9;
  const total = subtotal + shipping;

  const checkout = async () => {
    setErr(""); setMsg(""); setLoading(true);
    try {
      const { data } = await api.post("/orders", { addressId: addressId ? Number(addressId) : null, notes });
      await loadCart();
      setMsg(data.message || "Pedido creado.");
      setTimeout(() => navigate("/pedidos"), 800);
    } catch (e) { setErr(e.message); }
    finally { setLoading(false); }
  };

  return (
    <div className="section">
      <div className="container">
        <h1 className="section-title">Carrito de compras</h1>
        <p className="section-sub">Revisa tus productos antes de finalizar la compra de demostración.</p>
        {items.length === 0 ? (
          <div className="empty card"><ShoppingBag size={48}/><p>Tu carrito está vacío.</p><Link to="/catalogo" className="btn btn-primary" style={{marginTop:"1rem"}}>Ir al catálogo</Link></div>
        ) : (
          <div className="cart-layout">
            <div>
              {items.map(item => (
                <div key={item.id} className="cart-item">
                  <div className="cart-item-img">{item.product.images?.[0]?.url ? <img src={item.product.images[0].url} alt="" /> : null}</div>
                  <div className="cart-item-info">
                    <p className="muted" style={{ fontSize: ".8rem" }}>{item.product.brand?.name}</p>
                    <h3>{item.product.name}</h3>
                    <p style={{ color: "var(--blue)", fontWeight: 700, margin: ".25rem 0 .75rem" }}>{formatPEN(item.product.discountPrice ?? item.product.price)}</p>
                    <div style={{ display: "flex", gap: ".75rem", alignItems: "center", flexWrap: "wrap" }}>
                      <div className="qty-control">
                        <button onClick={() => updateCartItem(item.id, Math.max(1, item.quantity - 1))}>-</button>
                        <span>{item.quantity}</span>
                        <button onClick={() => updateCartItem(item.id, item.quantity + 1)}>+</button>
                      </div>
                      <button className="btn btn-danger btn-sm" onClick={() => removeCartItem(item.id)}><Trash2 size={16}/> Quitar</button>
                    </div>
                  </div>
                  <div style={{ fontWeight: 800, color: "var(--navy)", fontSize: "1.1rem" }}>{formatPEN(Number(item.product.discountPrice ?? item.product.price) * item.quantity)}</div>
                </div>
              ))}
            </div>
            <div className="summary">
              <h3>Resumen</h3>
              <div className="summary-row"><span>Subtotal</span><span>{formatPEN(subtotal)}</span></div>
              {subtotal > 0 && <div style={{marginBlock:"1rem"}}><small>{subtotal >= 500 ? "¡Tienes envío gratis!" : "Te faltan " + formatPEN(500-subtotal) + " para el envío gratis"}</small>
              <progress aria-label="Avance para envío gratis" className="shipping-progress" max="500" value={Math.min(500,subtotal)} /></div>}
              <div className="summary-row"><span>Envío</span><span>{shipping === 0 ? "Gratis" : formatPEN(shipping)}</span></div>
              <div className="summary-row total"><span>Total</span><span>{formatPEN(total)}</span></div>
              <div className="form-group" style={{ marginTop: "1rem" }}>
                <label className="label">Dirección de envío</label>
                <select className="input" value={addressId} onChange={(e) => setAddressId(e.target.value)}>
                  <option value="">Seleccionar dirección (opcional)</option>
                  {addresses.map(a => <option key={a.id} value={a.id}>{a.label ? `${a.label} - ` : ""}{a.line1}, {a.city}</option>)}
                </select>
                {addresses.length === 0 && <p className="muted" style={{ fontSize: ".8rem", marginTop: ".4rem" }}>Puedes agregar direcciones en tu perfil.</p>}
              </div>
              <div className="form-group">
                <label className="label">Notas (opcional)</label>
                <textarea className="input" rows={2} value={notes} onChange={(e) => setNotes(e.target.value)} />
              </div>
              {err && <div className="error-msg">{err}</div>}
              {msg && <div className="success-msg">{msg}</div>}
              <button className="btn btn-primary" style={{ width: "100%" }} onClick={checkout} disabled={loading}>{loading ? "Procesando..." : "Finalizar compra (Demo)"}</button>
              <p className="muted" style={{ fontSize: ".75rem", marginTop: ".75rem", textAlign: "center" }}>No se realizan pagos reales. Este es un flujo de demostración.</p>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
