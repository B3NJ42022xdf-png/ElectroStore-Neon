import { GitCompareArrows, Trash2 } from "lucide-react";
import { useShop } from "../context/ShopContext";
import { formatPEN } from "../utils/format";
import { Link } from "react-router-dom";

export default function Compare() {
  const { compare, removeCompare, clearCompare } = useShop();
  if (!compare.length) return <div className="container section empty card"><GitCompareArrows size={48}/><p>Agrega productos para comparar.</p><Link to="/catalogo" className="btn btn-primary" style={{marginTop:"1rem"}}>Ir al catálogo</Link></div>;
  const row = (label, fn) => <tr key={label}><th style={{width:180}}>{label}</th>{compare.map(p => <td key={p.id}>{fn(p)}</td>)}</tr>;
  return (
    <div className="section"><div className="container">
      <div style={{display:"flex",justifyContent:"space-between",alignItems:"center",gap:"1rem",marginBottom:"1.5rem",flexWrap:"wrap"}}>
        <div><h1 className="section-title">Comparador de productos</h1><p className="section-sub" style={{marginBottom:0}}>Compara hasta 4 productos.</p></div>
        <button className="btn btn-outline" onClick={clearCompare}>Limpiar</button>
      </div>
      <div className="card table-wrap"><table>
        <thead><tr><th>Característica</th>{compare.map(p => <th key={p.id}>{p.name} <button onClick={()=>removeCompare(p.id)} style={{color:"var(--red)",marginLeft:8}}><Trash2 size={14}/></button></th>)}</tr></thead>
        <tbody>
          {row("Marca", p=>p.brand?.name||"-")}
          {row("Categoría", p=>p.category?.name||"-")}
          {row("Precio", p=>formatPEN(p.discountPrice ?? p.price))}
          {row("Precio regular", p=>p.discountPrice ? formatPEN(p.price): "-")}
          {row("Stock", p=>p.stock>0?`${p.stock} unidades`:"Agotado")}
        </tbody>
      </table></div>
    </div></div>
  );
}
