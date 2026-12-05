import { useState } from "react";
import { Link, NavLink, useNavigate } from "react-router-dom";
import { ShoppingCart, Heart, User, Search, Menu, X, LogOut, Shield, Zap } from "lucide-react";
import { useAuth } from "../context/AuthContext";
import { useShop } from "../context/ShopContext";

export default function Navbar() {
  const { user, logout, isAdmin } = useAuth();
  const { cartCount, favorites } = useShop();
  const [q, setQ] = useState("");
  const [open, setOpen] = useState(false);
  const navigate = useNavigate();

  const onSearch = (e) => {
    e.preventDefault();
    if (q.trim()) { navigate(`/catalogo?q=${encodeURIComponent(q.trim())}`); setQ(""); setOpen(false); }
  };

  return (
    <header className="navbar">
      <div className="container nav-inner">
        <Link to="/" className="brand" onClick={() => setOpen(false)}>
          <span className="brand-icon"><Zap size={20} color="#fff" /></span>
          Electro<span>Store</span>
        </Link>

        <form className="nav-search" onSubmit={onSearch}>
          <Search size={18} className="search-icon" />
          <input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Buscar productos, marcas..." aria-label="Buscar productos" />
        </form>

        <button className="mobile-toggle" onClick={() => setOpen(!open)} aria-label="Menú">
          {open ? <X size={22} /> : <Menu size={22} />}
        </button>

        <nav className={`nav-links ${open ? "open" : ""}`}>
          <NavLink to="/" className="nav-link" onClick={() => setOpen(false)}>Inicio</NavLink>
          <NavLink to="/catalogo" className="nav-link" onClick={() => setOpen(false)}>Catálogo</NavLink>
          <NavLink to="/ofertas" className="nav-link" onClick={() => setOpen(false)}>Ofertas</NavLink>
          <NavLink to="/contacto" className="nav-link" onClick={() => setOpen(false)}>Contacto</NavLink>
          {isAdmin && <NavLink to="/admin" className="nav-link" onClick={() => setOpen(false)}><Shield size={16}/> Admin</NavLink>}
        </nav>

        <div style={{ display: "flex", gap: ".25rem", alignItems: "center" }}>
          <Link to="/favoritos" className="nav-icon-btn" aria-label="Favoritos">
            <Heart size={20} />
            {favorites.length > 0 && <span className="nav-badge">{favorites.length}</span>}
          </Link>
          <Link to="/carrito" className="nav-icon-btn" aria-label="Carrito">
            <ShoppingCart size={20} />
            {cartCount > 0 && <span className="nav-badge">{cartCount}</span>}
          </Link>
          {user ? (
            <div style={{ display: "flex", gap: ".25rem" }}>
              <Link to="/perfil" className="nav-icon-btn" aria-label="Perfil"><User size={20} /></Link>
              <button className="nav-icon-btn" onClick={logout} aria-label="Cerrar sesión"><LogOut size={20} /></button>
            </div>
          ) : (
            <Link to="/login" className="btn btn-primary btn-sm" style={{ marginLeft: ".5rem" }}>Ingresar</Link>
          )}
        </div>
      </div>
    </header>
  );
}
