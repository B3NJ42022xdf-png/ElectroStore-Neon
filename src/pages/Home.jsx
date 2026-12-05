import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { ArrowRight, Truck, ShieldCheck, Headphones, Laptop, Smartphone, Monitor, Keyboard, Mouse, Cpu, Watch, Gamepad2, Tablet, Headset, Camera, Package } from "lucide-react";
import api from "../services/api";
import ProductCard from "../components/ProductCard";

const iconMap = { Laptops: Laptop, Computadoras: Monitor, Celulares: Smartphone, Tablets: Tablet, Monitores: Monitor, Teclados: Keyboard, Mouse: Mouse, Audífonos: Headset, "Componentes de PC": Cpu, "Accesorios electrónicos": Camera, Smartwatch: Watch, "Productos gamer": Gamepad2 };

export default function Home() {
  const [featured, setFeatured] = useState([]);
  const [offers, setOffers] = useState([]);
  const [categories, setCategories] = useState([]);

  useEffect(() => {
    api.get("/products/featured").then(r => setFeatured(r.data.items || [])).catch(() => {});
    api.get("/products/offers").then(r => setOffers(r.data.items || [])).catch(() => {});
    api.get("/categories").then(r => setCategories(r.data.items || [])).catch(() => {});
  }, []);

  return (
    <>
      <section className="hero">
        <div className="container hero-grid">
          <div>
            <span className="badge" style={{ marginBottom: "1rem", background: "rgba(96,165,250,.15)", color: "#93C5FD" }}>Nueva temporada tecnológica</span>
            <h1>Tecnología que impulsa <span>tu día a día</span></h1>
            <p>Descubre laptops, celulares, accesorios y equipos gamer con la mejor calidad, precios en soles y una experiencia de compra moderna.</p>
            <div className="hero-actions">
              <Link to="/catalogo" className="btn btn-primary">Explorar catálogo <ArrowRight size={18} /></Link>
              <Link to="/ofertas" className="btn btn-outline" style={{ background: "rgba(255,255,255,.08)", color: "#fff", borderColor: "rgba(255,255,255,.2)" }}>Ver ofertas</Link>
            </div>
            <div className="hero-stats">
              <div className="hero-stat"><strong>+500</strong><span>Productos</span></div>
              <div className="hero-stat"><strong>24/7</strong><span>Soporte</span></div>
              <div className="hero-stat"><strong>100%</strong><span>Seguro</span></div>
            </div>
          </div>
          <div className="hero-visual">
            <div className="hero-visual-inner">
              <div className="hero-visual-icon"><Laptop size={64} /></div>
              <h3 style={{ fontSize: "1.5rem", marginBottom: ".5rem" }}>ElectroStore-Neon</h3>
              <p style={{ color: "#94A3B8" }}>Tu ecosistema tecnológico en un solo lugar.</p>
            </div>
          </div>
        </div>
      </section>

      <section className="section" style={{ paddingBottom: "2rem" }}>
        <div className="container" style={{ display: "grid", gridTemplateColumns: "repeat(3,1fr)", gap: "1rem" }}>
          {[{icon:Truck,title:"Envío a nivel nacional",desc:"Entrega rápida y segura"},{icon:ShieldCheck,title:"Compra protegida",desc:"Flujo de compra demo seguro"},{icon:Headphones,title:"Soporte experto",desc:"Te ayudamos a elegir"}].map((b, i) => (
            <div key={i} className="card" style={{ padding: "1.25rem", display: "flex", gap: "1rem", alignItems: "center" }}>
              <div style={{ width: 48, height: 48, borderRadius: 12, background: "var(--blue-soft)", color: "var(--blue)", display: "grid", placeItems: "center", flexShrink: 0 }}><b.icon size={22} /></div>
              <div><strong style={{ color: "var(--navy)", display: "block" }}>{b.title}</strong><span className="muted" style={{ fontSize: ".875rem" }}>{b.desc}</span></div>
            </div>
          ))}
        </div>
      </section>

      <section className="section">
        <div className="container">
          <h2 className="section-title">Categorías</h2>
          <p className="section-sub">Encuentra lo que necesitas por categoría</p>
          <div className="cat-grid">
            {(categories.length ? categories : ["Laptops","Celulares","Tablets","Monitores","Audífonos","Productos gamer"].map(n=>({name:n,slug:n.toLowerCase().replace(/ /g,"-")}))).slice(0,12).map((cat) => {
              const Icon = iconMap[cat.name] || Package;
              return (
                <Link key={cat.slug || cat.name} to={`/catalogo?category=${cat.slug || ""}`} className="cat-card">
                  <div className="cat-icon"><Icon size={26} /></div>
                  <h3>{cat.name}</h3>
                </Link>
              );
            })}
          </div>
        </div>
      </section>

      <section className="section" style={{ paddingTop: 0 }}>
        <div className="container">
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "end", gap: "1rem", marginBottom: "2rem", flexWrap: "wrap" }}>
            <div><h2 className="section-title">Productos destacados</h2><p className="section-sub" style={{ marginBottom: 0 }}>Selección recomendada por nuestro equipo</p></div>
            <Link to="/catalogo" className="btn btn-outline">Ver todo</Link>
          </div>
          <div className="products-grid">
            {featured.length ? featured.map(p => <ProductCard key={p.id} product={p} />) : <p className="muted">No hay productos destacados todavía.</p>}
          </div>
        </div>
      </section>

      <section className="section" style={{ paddingTop: 0 }}>
        <div className="container">
          <div className="promo-banner">
            <div>
              <span className="badge" style={{ background: "rgba(255,255,255,.15)", color: "#fff", marginBottom: "1rem" }}>Ofertas especiales</span>
              <h2>Hasta 30% de descuento en equipos seleccionados</h2>
              <p>Aprovecha promociones por tiempo limitado en laptops, periféricos y accesorios gamer.</p>
              <Link to="/ofertas" className="btn btn-dark">Ver ofertas <ArrowRight size={18} /></Link>
            </div>
            <div style={{ fontSize: "5rem", fontWeight: 800, opacity: .15, lineHeight: 1 }}>SALE</div>
          </div>
        </div>
      </section>

      <section className="section" style={{ paddingTop: 0 }}>
        <div className="container">
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "end", gap: "1rem", marginBottom: "2rem", flexWrap: "wrap" }}>
            <div><h2 className="section-title">Ofertas</h2><p className="section-sub" style={{ marginBottom: 0 }}>Precios especiales en soles (S/)</p></div>
            <Link to="/ofertas" className="btn btn-outline">Ver más</Link>
          </div>
          <div className="products-grid">
            {offers.length ? offers.map(p => <ProductCard key={p.id} product={p} />) : <p className="muted">Aún no hay ofertas activas.</p>}
          </div>
        </div>
      </section>
    </>
  );
}
