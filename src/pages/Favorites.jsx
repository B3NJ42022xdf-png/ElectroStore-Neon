import { Link } from "react-router-dom";
import { Heart } from "lucide-react";
import { useAuth } from "../context/AuthContext";
import { useShop } from "../context/ShopContext";
import ProductCard from "../components/ProductCard";

export default function Favorites() {
  const { user } = useAuth();
  const { favorites } = useShop();
  if (!user) return <div className="container section empty card"><Heart size={48}/><p>Inicia sesión para ver tus favoritos.</p><Link to="/login" className="btn btn-primary" style={{marginTop:"1rem"}}>Ingresar</Link></div>;
  const products = favorites.map(f => f.product).filter(Boolean);
  return (
    <div className="section"><div className="container">
      <h1 className="section-title">Mis favoritos</h1>
      <p className="section-sub">Productos que te interesan.</p>
      {products.length ? <div className="products-grid">{products.map(p => <ProductCard key={p.id} product={p} />)}</div> : <div className="empty card"><p>No tienes favoritos aún.</p></div>}
    </div></div>
  );
}
