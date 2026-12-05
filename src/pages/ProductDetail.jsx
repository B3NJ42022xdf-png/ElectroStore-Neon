import { useEffect, useState } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { ShoppingCart, Heart, GitCompareArrows, Package, ShieldCheck, Truck } from "lucide-react";
import api from "../services/api";
import { formatPEN } from "../utils/format";
import { useAuth } from "../context/AuthContext";
import { useShop } from "../context/ShopContext";

export default function ProductDetail() {
  const { slug } = useParams();
  const navigate = useNavigate();
  const { user } = useAuth();
  const { addToCart, toggleFavorite, isFavorite, toggleCompare } = useShop();
  const [product, setProduct] = useState(null);
  const [img, setImg] = useState(0);
  const [qty, setQty] = useState(1);
  const [msg, setMsg] = useState("");

  useEffect(() => {
    api.get(`/products/${slug}`).then(r => setProduct(r.data.product)).catch(() => setProduct(null));
  }, [slug]);

  if (!product) return <div className="container section"><p className="muted">Cargando producto...</p></div>;

  const hasDiscount = product.discountPrice && Number(product.discountPrice) < Number(product.price);
  const price = hasDiscount ? product.discountPrice : product.price;
  const liked = isFavorite(product.id);

  const handleAdd = async () => {
    if (!user) return navigate("/login");
    try { await addToCart(product.id, qty); setMsg("Producto agregado al carrito."); }
    catch (e) { setMsg(e.message); }
  };

  return (
    <div className="section">
      <div className="container detail-grid">
        <div className="detail-gallery">
          <div className="detail-main-img">
            {product.images?.[img]?.url ? <img src={product.images[img].url} alt={product.name} /> : <Package size={80} color="#CBD5E1" />}
          </div>
          {product.images?.length > 1 && (
            <div className="detail-thumbs">
              {product.images.map((im, i) => (
                <button key={im.id || i} className={`detail-thumb ${i===img?"active":""}`} onClick={() => setImg(i)}>
                  <img src={im.url} alt="" />
                </button>
              ))}
            </div>
          )}
        </div>

        <div className="detail-info">
          <span className="badge">{product.category?.name}</span>
          <p style={{ color: "var(--blue)", fontWeight: 600, marginTop: ".75rem" }}>{product.brand?.name}</p>
          <h1>{product.name}</h1>
          <p className="muted" style={{ marginBottom: "1rem" }}>{product.description}</p>

          <div className="detail-price">
            <span>{formatPEN(price)}</span>
            {hasDiscount && <span className="price-old" style={{ fontSize: "1.2rem" }}>{formatPEN(product.price)}</span>}
          </div>

          <div className="detail-stock">
            {product.stock > 0 ? <span className="badge badge-green">En stock ({product.stock} disponibles)</span> : <span className="badge badge-red">Agotado</span>}
          </div>

          <div style={{ display: "flex", gap: ".75rem", alignItems: "center", marginBottom: "1rem", flexWrap: "wrap" }}>
            <div className="qty-control">
              <button onClick={() => setQty(q => Math.max(1, q-1))}>-</button>
              <span>{qty}</span>
              <button onClick={() => setQty(q => Math.min(product.stock || 1, q+1))}>+</button>
            </div>
            <button className="btn btn-primary" onClick={handleAdd} disabled={product.stock <= 0}><ShoppingCart size={18}/> Agregar al carrito</button>
            <button className={`btn btn-outline ${liked?"":" "}`} onClick={async () => { if(!user) return navigate("/login"); await toggleFavorite(product.id); }}>
              <Heart size={18} fill={liked?"currentColor":"none"} color={liked?"var(--red)":undefined} /> Favorito
            </button>
            <button className="btn btn-outline" onClick={() => toggleCompare(product)}><GitCompareArrows size={18}/> Comparar</button>
          </div>
          {msg && <p style={{ color: "var(--green)", fontWeight: 500, marginBottom: "1rem" }}>{msg}</p>}

          <div style={{ display: "grid", gap: ".5rem", marginBottom: "1.5rem" }}>
            <div className="muted" style={{ display: "flex", gap: ".5rem", alignItems: "center" }}><Truck size={16}/> Envío gratis en compras desde S/ 500.00</div>
            <div className="muted" style={{ display: "flex", gap: ".5rem", alignItems: "center" }}><ShieldCheck size={16}/> Compra de demostración segura</div>
          </div>

          {product.specifications?.length > 0 && (
            <div className="specs-table">
              <h3>Especificaciones técnicas</h3>
              {product.specifications.map(s => (
                <div key={s.id} className="spec-row"><span>{s.key}</span><span>{s.value}</span></div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
