import { Link } from "react-router-dom";
import { Heart, ShoppingCart, GitCompareArrows, Package } from "lucide-react";
import { formatPEN } from "../utils/format";
import { useAuth } from "../context/AuthContext";
import { useShop } from "../context/ShopContext";

export default function ProductCard({ product }) {
  const { user } = useAuth();
  const { addToCart, toggleFavorite, isFavorite, toggleCompare, compare } = useShop();
  const img = product.images?.[0]?.url;
  const hasDiscount = product.discountPrice && Number(product.discountPrice) < Number(product.price);
  const discountPct = hasDiscount ? Math.round((1 - Number(product.discountPrice) / Number(product.price)) * 100) : 0;
  const liked = isFavorite(product.id);
  const inCompare = compare.some((p) => p.id === product.id);

  const handleAdd = async (e) => {
    e.preventDefault();
    if (!user) return window.location.assign("/login");
    try { await addToCart(product.id, 1); } catch (err) { alert(err.message); }
  };
  const handleFav = async (e) => {
    e.preventDefault();
    if (!user) return window.location.assign("/login");
    try { await toggleFavorite(product.id); } catch (err) { alert(err.message); }
  };

  return (
    <article className="product-card">
      <Link to={`/producto/${product.slug || product.id}`} className="product-img">
        {img ? <img src={img} alt={product.name} loading="lazy" /> : <Package size={56} className="placeholder-icon" />}
        {hasDiscount && <span className="product-discount">-{discountPct}%</span>}
        <div className="product-actions">
          <button className={`icon-btn ${liked ? "active" : ""}`} onClick={handleFav} aria-label="Favorito"><Heart size={18} fill={liked ? "currentColor" : "none"} /></button>
          <button className={`icon-btn ${inCompare ? "active" : ""}`} onClick={(e) => { e.preventDefault(); toggleCompare(product); }} aria-label="Comparar"><GitCompareArrows size={18} /></button>
        </div>
      </Link>
      <div className="product-body">
        <div className="product-brand">{product.brand?.name || "Marca"}</div>
        <Link to={`/producto/${product.slug || product.id}`} className="product-name">{product.name}</Link>
        <div className="product-prices">
          <span className="product-price">{formatPEN(hasDiscount ? product.discountPrice : product.price)}</span>
          {hasDiscount && <span className="price-old">{formatPEN(product.price)}</span>}
        </div>
        <div className="product-footer">
          <button className="btn btn-primary btn-sm" onClick={handleAdd} disabled={product.stock <= 0}>
            <ShoppingCart size={16} /> {product.stock <= 0 ? "Agotado" : "Agregar"}
          </button>
        </div>
      </div>
    </article>
  );
}
