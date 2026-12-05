export const formatPEN = (value) =>
  new Intl.NumberFormat("es-PE", { style: "currency", currency: "PEN" }).format(Number(value || 0));

export const formatDate = (value) =>
  value ? new Date(value).toLocaleDateString("es-PE", { year: "numeric", month: "short", day: "2-digit" }) : "-";
