import { useEffect, useState } from "react";
import { useSearchParams } from "react-router-dom";
import { SlidersHorizontal } from "lucide-react";
import api from "../services/api";
import ProductCard from "../components/ProductCard";

export default function Catalog({ offersOnly = false }) {
  const [params, setParams] = useSearchParams();
  const [items, setItems] = useState([]);
  const [categories, setCategories] = useState([]);
  const [brands, setBrands] = useState([]);
  const [total, setTotal] = useState(0);
  const [loading, setLoading] = useState(true);

  const q = params.get("q") || "";
  const category = params.get("category") || "";
  const brand = params.get("brand") || "";
  const minPrice = params.get("minPrice") || "";
  const maxPrice = params.get("maxPrice") || "";
  const sort = params.get("sort") || "newest";

  useEffect(() => { api.get("/categories").then(r=>setCategories(r.data.items||[])).catch(()=>{}); api.get("/brands").then(r=>setBrands(r.data.items||[])).catch(()=>{}); }, []);

  useEffect(() => {
    setLoading(true);
    const p = new URLSearchParams();
    if (q) p.set("search", q);
    if (category) p.set("category", category);
    if (brand) p.set("brand", brand);
    if (minPrice) p.set("minPrice", minPrice);
    if (maxPrice) p.set("maxPrice", maxPrice);
    if (sort) p.set("sort", sort);
    if (offersOnly) p.set("offers", "true");
    api.get(`/products?${p.toString()}`)
      .then(r => { setItems(r.data.items || []); setTotal(r.data.total || 0); })
      .catch(() => {})
      .finally(() => setLoading(false));
  }, [q, category, brand, minPrice, maxPrice, sort, offersOnly]);

  const update = (key, value) => {
    const next = new URLSearchParams(params);
    if (value) next.set(key, value); else next.delete(key);
    setParams(next);
  };

  return (
    <div className="section">
      <div className="container catalog-layout">
        <aside className="filters">
          <h3><SlidersHorizontal size={18} /> Filtros</h3>
          <div className="filter-group">
            <h4>Categoría</h4>
            <label className="filter-option"><input type="radio" name="cat" checked={!category} onChange={() => update("category", "")} /> Todas</label>
            {categories.map(c => (
              <label key={c.id} className="filter-option"><input type="radio" name="cat" checked={category===c.slug} onChange={() => update("category", c.slug)} /> {c.name}</label>
            ))}
          </div>
          <div className="filter-group">
            <h4>Marca</h4>
            <label className="filter-option"><input type="radio" name="brand" checked={!brand} onChange={() => update("brand", "")} /> Todas</label>
            {brands.map(b => (
              <label key={b.id} className="filter-option"><input type="radio" name="brand" checked={brand===b.slug} onChange={() => update("brand", b.slug)} /> {b.name}</label>
            ))}
          </div>
          <div className="filter-group">
            <h4>Precio (S/)</h4>
            <div style={{ display: "grid", gap: ".5rem" }}>
              <input className="input" type="number" placeholder="Mínimo" value={minPrice} onChange={(e) => update("minPrice", e.target.value)} />
              <input className="input" type="number" placeholder="Máximo" value={maxPrice} onChange={(e) => update("maxPrice", e.target.value)} />
            </div>
          </div>
          <button className="btn btn-outline btn-sm" style={{ width: "100%" }} onClick={() => setParams(offersOnly ? {} : {})}>Limpiar filtros</button>
        </aside>

        <div>
          <div className="catalog-header">
            <div>
              <h1>{offersOnly ? "Ofertas" : "Catálogo"}</h1>
              <p className="muted">{total} producto{total !== 1 ? "s" : ""} {q ? `para "${q}"` : ""}</p>
            </div>
            <select className="input" style={{ width: 220 }} value={sort} onChange={(e) => update("sort", e.target.value)}>
              <option value="newest">Más recientes</option>
              <option value="price_asc">Precio: menor a mayor</option>
              <option value="price_desc">Precio: mayor a menor</option>
              <option value="name">Nombre</option>
            </select>
          </div>

          {loading ? <p className="muted">Cargando productos...</p> : (
            items.length ? <div className="products-grid" style={{ gridTemplateColumns: "repeat(3, 1fr)" }}>{items.map(p => <ProductCard key={p.id} product={p} />)}</div>
            : <div className="empty card"><p>No se encontraron productos.</p></div>
          )}
        </div>
      </div>
    </div>
  );
}
