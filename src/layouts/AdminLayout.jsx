import { NavLink, Outlet, useNavigate } from "react-router-dom";
import { LayoutDashboard, Package, Layers, Tag, Users, ShoppingBag, Percent, Boxes, BarChart3, Settings, LogOut, Zap } from "lucide-react";
import { useAuth } from "../context/AuthContext";

export default function AdminLayout() {
  const { logout, user } = useAuth();
  const navigate = useNavigate();
  const onLogout = async () => { await logout(); navigate("/admin/login"); };
  const linkClass = ({ isActive }) => isActive ? "active" : "";

  return (
    <div className="admin-shell">
      <aside className="admin-sidebar">
        <div className="admin-brand"><Zap size={20} color="#60A5FA" /> Electro<span>Admin</span></div>
        <nav className="admin-nav">
          <NavLink to="/admin" end className={linkClass}><LayoutDashboard size={18}/> Dashboard</NavLink>
          <NavLink to="/admin/productos" className={linkClass}><Package size={18}/> Productos</NavLink>
          <NavLink to="/admin/categorias" className={linkClass}><Layers size={18}/> Categorías</NavLink>
          <NavLink to="/admin/marcas" className={linkClass}><Tag size={18}/> Marcas</NavLink>
          <NavLink to="/admin/inventario" className={linkClass}><Boxes size={18}/> Inventario</NavLink>
          <NavLink to="/admin/clientes" className={linkClass}><Users size={18}/> Clientes</NavLink>
          <NavLink to="/admin/pedidos" className={linkClass}><ShoppingBag size={18}/> Pedidos</NavLink>
          <NavLink to="/admin/promociones" className={linkClass}><Percent size={18}/> Promociones</NavLink>
          <NavLink to="/admin/reportes" className={linkClass}><BarChart3 size={18}/> Reportes</NavLink>
          <NavLink to="/admin/configuracion" className={linkClass}><Settings size={18}/> Configuración</NavLink>
          <button onClick={onLogout} style={{ marginTop: "1rem" }}><LogOut size={18}/> Cerrar sesión</button>
        </nav>
        <div style={{ marginTop: "2rem", padding: ".75rem", fontSize: ".8rem", color: "#64748B" }}>
          {user?.firstName} {user?.lastName}
        </div>
      </aside>
      <main className="admin-main"><Outlet /></main>
    </div>
  );
}
