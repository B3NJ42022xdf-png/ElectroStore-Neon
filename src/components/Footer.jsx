import { Link } from "react-router-dom";
import { Zap, Globe, Mail, Phone, MapPin } from "lucide-react";

const year = new Date().getFullYear();
export default function Footer() {
  return (
    <footer className="footer">
      <div className="container footer-grid">
        <div className="footer-brand">
          <div className="brand"><span className="brand-icon"><Zap size={20} color="#fff" /></span>Electro<span>Store</span></div>
          <p>Tu tienda de tecnología de confianza en Perú. Productos originales, precios competitivos y atención profesional.</p>
          <div className="socials" style={{ marginTop: "1.25rem" }}>
            <a href="#" aria-label="Sitio web"><Globe size={18} /></a>
            <a href="#" aria-label="Correo"><Mail size={18} /></a>
            <a href="#" aria-label="Teléfono"><Phone size={18} /></a>
          </div>
        </div>
        <div>
          <h4>Tienda</h4>
          <ul>
            <li><Link to="/catalogo">Catálogo</Link></li>
            <li><Link to="/ofertas">Ofertas</Link></li>
            <li><Link to="/comparar">Comparador</Link></li>
            <li><Link to="/contacto">Contacto</Link></li>
          </ul>
        </div>
        <div>
          <h4>Mi cuenta</h4>
          <ul>
            <li><Link to="/perfil">Perfil</Link></li>
            <li><Link to="/pedidos">Mis pedidos</Link></li>
            <li><Link to="/favoritos">Favoritos</Link></li>
            <li><Link to="/carrito">Carrito</Link></li>
          </ul>
        </div>
        <div>
          <h4>Contacto</h4>
          <ul>
            <li style={{ display: "flex", gap: ".5rem" }}><MapPin size={16} style={{ marginTop: 3, flexShrink: 0 }} /> Lima, Perú</li>
            <li style={{ display: "flex", gap: ".5rem" }}><Phone size={16} style={{ marginTop: 3, flexShrink: 0 }} /> +51 999 999 999</li>
            <li style={{ display: "flex", gap: ".5rem" }}><Mail size={16} style={{ marginTop: 3, flexShrink: 0 }} /> soporte@electrostore.pe</li>
          </ul>
        </div>
      </div>
      <div className="container footer-bottom">
        <span>© {year} ElectroStore-Neon. Todos los derechos reservados.</span>
        <span>Pagos de demostración · Precios en S/ (PEN)</span>
      </div>
    </footer>
  );
}
