import { useEffect, useMemo, useState } from "react";
import { Plus, Pencil, Search, Users } from "lucide-react";
import api from "../../services/api";
import { formatDate } from "../../utils/format";

const empty = { firstName: "", lastName: "", email: "", phone: "", password: "", isActive: true };

export default function AdminCustomers() {
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [q, setQ] = useState("");
  const [status, setStatus] = useState("todos");
  const [open, setOpen] = useState(false);
  const [editing, setEditing] = useState(null);
  const [form, setForm] = useState(empty);
  const [saving, setSaving] = useState(false);
  const [msg, setMsg] = useState("");

  const load = async () => {
    setLoading(true);
    setError("");
    try {
      const { data } = await api.get("/admin/customers");
      setItems(data.items || []);
    } catch (e) {
      setError(e.message || "No se pudieron cargar los clientes.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { load(); }, []);

  const filtered = useMemo(() => {
    return items.filter((c) => {
      const text = `${c.firstName} ${c.lastName} ${c.email} ${c.phone || ""}`.toLowerCase();
      const matchQ = !q.trim() || text.includes(q.toLowerCase());
      const matchStatus = status === "todos" ? true : status === "activos" ? c.isActive : !c.isActive;
      return matchQ && matchStatus;
    });
  }, [items, q, status]);

  const stats = useMemo(() => ({
    total: items.length,
    activos: items.filter((c) => c.isActive).length,
    inactivos: items.filter((c) => !c.isActive).length,
  }), [items]);

  const openCreate = () => { setEditing(null); setForm(empty); setMsg(""); setOpen(true); };
  const openEdit = (c) => { setEditing(c); setForm({ firstName: c.firstName, lastName: c.lastName, email: c.email, phone: c.phone || "", password: "", isActive: c.isActive }); setMsg(""); setOpen(true); };

  const save = async (e) => {
    e.preventDefault();
    setSaving(true); setMsg("");
    try {
      if (editing) {
        const payload = { ...form };
        if (!payload.password) delete payload.password;
        await api.put(`/admin/customers/${editing.id}`, payload);
      } else {
        await api.post("/admin/customers", form);
      }
      setOpen(false);
      await load();
    } catch (e) {
      setMsg(e.message || "Error al guardar.");
    } finally {
      setSaving(false);
    }
  };

  const toggle = async (id) => {
    try { await api.patch(`/admin/customers/${id}/toggle`); await load(); }
    catch (e) { alert(e.message); }
  };

  return (
    <div>
      <div className="admin-topbar">
        <div>
          <h1>Clientes</h1>
          <p className="muted">Gestión de clientes registrada en la base de datos.</p>
        </div>
        <button className="btn btn-primary" onClick={openCreate}><Plus size={18} /> Nuevo cliente</button>
      </div>

      <div className="stats-grid" style={{ gridTemplateColumns: "repeat(3, 1fr)" }}>
        <div className="stat-card"><div className="stat-icon" style={{ background: "#DBEAFE", color: "#2563EB" }}><Users size={22} /></div><div className="stat-label">Total clientes</div><div className="stat-value">{stats.total}</div></div>
        <div className="stat-card"><div className="stat-label">Activos</div><div className="stat-value" style={{ color: "var(--green)" }}>{stats.activos}</div></div>
        <div className="stat-card"><div className="stat-label">Inactivos</div><div className="stat-value" style={{ color: "var(--red)" }}>{stats.inactivos}</div></div>
      </div>

      <div className="panel">
        <div className="panel-header" style={{ gap: "1rem", flexWrap: "wrap" }}>
          <h2>Listado de clientes</h2>
          <div style={{ display: "flex", gap: ".75rem", flexWrap: "wrap", marginLeft: "auto" }}>
            <div style={{ position: "relative" }}>
              <Search size={16} style={{ position: "absolute", left: 10, top: "50%", transform: "translateY(-50%)", color: "var(--muted)" }} />
              <input className="input" style={{ paddingLeft: 34, minWidth: 260 }} placeholder="Buscar por nombre o correo..." value={q} onChange={(e) => setQ(e.target.value)} />
            </div>
            <select className="input" style={{ width: 180 }} value={status} onChange={(e) => setStatus(e.target.value)}>
              <option value="todos">Todos los estados</option>
              <option value="activos">Activos</option>
              <option value="inactivos">Inactivos</option>
            </select>
          </div>
        </div>

        {error && <div className="error-msg">{error}</div>}
        {loading ? <p className="muted">Cargando clientes desde la base de datos...</p> : (
          <div className="table-wrap">
            <table>
              <thead>
                <tr>
                  <th>#</th>
                  <th>Cliente</th>
                  <th>Correo</th>
                  <th>Teléfono</th>
                  <th>Pedidos</th>
                  <th>Registro</th>
                  <th>Estado</th>
                  <th>Acciones</th>
                </tr>
              </thead>
              <tbody>
                {filtered.map((c) => (
                  <tr key={c.id}>
                    <td>{c.id}</td>
                    <td style={{ fontWeight: 600, color: "var(--navy)" }}>{c.firstName} {c.lastName}</td>
                    <td>{c.email}</td>
                    <td>{c.phone || "-"}</td>
                    <td>{c._count?.orders ?? 0}</td>
                    <td>{formatDate(c.createdAt)}</td>
                    <td><span className={`badge ${c.isActive ? "badge-green" : "badge-red"}`}>{c.isActive ? "Activo" : "Inactivo"}</span></td>
                    <td style={{ whiteSpace: "nowrap" }}>
                      <button className="btn btn-outline btn-sm" onClick={() => openEdit(c)}><Pencil size={14} /> Editar</button>{" "}
                      <button className="btn btn-outline btn-sm" onClick={() => toggle(c.id)}>{c.isActive ? "Desactivar" : "Activar"}</button>
                    </td>
                  </tr>
                ))}
                {filtered.length === 0 && (
                  <tr><td colSpan="8" style={{ textAlign: "center", padding: "2rem", color: "var(--muted)" }}>No se encontraron clientes.</td></tr>
                )}
              </tbody>
            </table>
          </div>
        )}
        <p className="muted" style={{ marginTop: "1rem", fontSize: ".85rem" }}>Mostrando {filtered.length} de {items.length} clientes.</p>
      </div>

      {open && (
        <div className="modal-backdrop" onClick={() => setOpen(false)}>
          <form className="modal" style={{ maxWidth: 640 }} onClick={(e) => e.stopPropagation()} onSubmit={save}>
            <div className="modal-header">
              <h2>{editing ? "Editar cliente" : "Nuevo cliente"}</h2>
              <button type="button" onClick={() => setOpen(false)}>✕</button>
            </div>
            {msg && <div className="error-msg">{msg}</div>}
            <div className="form-grid">
              <div className="form-group"><label className="label">Nombre</label><input className="input" value={form.firstName} onChange={(e) => setForm({ ...form, firstName: e.target.value })} required /></div>
              <div className="form-group"><label className="label">Apellido</label><input className="input" value={form.lastName} onChange={(e) => setForm({ ...form, lastName: e.target.value })} required /></div>
            </div>
            <div className="form-grid">
              <div className="form-group"><label className="label">Correo</label><input className="input" type="email" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} required /></div>
              <div className="form-group"><label className="label">Teléfono</label><input className="input" value={form.phone} onChange={(e) => setForm({ ...form, phone: e.target.value })} /></div>
            </div>
            <div className="form-group">
              <label className="label">{editing ? "Nueva contraseña (opcional)" : "Contraseña"}</label>
              <input className="input" type="password" minLength={editing ? undefined : 8} value={form.password} onChange={(e) => setForm({ ...form, password: e.target.value })} required={!editing} placeholder={editing ? "Dejar vacío para no cambiar" : "Mínimo 8 caracteres"} />
            </div>
            <label style={{ display: "flex", gap: ".5rem", marginBottom: "1rem", alignItems: "center" }}>
              <input type="checkbox" checked={form.isActive} onChange={(e) => setForm({ ...form, isActive: e.target.checked })} /> Cliente activo
            </label>
            <div style={{ display: "flex", gap: ".75rem", justifyContent: "flex-end" }}>
              <button type="button" className="btn btn-outline" onClick={() => setOpen(false)}>Cancelar</button>
              <button className="btn btn-primary" disabled={saving}>{saving ? "Guardando..." : "Guardar"}</button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}
