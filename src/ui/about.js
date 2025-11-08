import { countTaurusByStatus } from "../api/taurus";

const statuses = [
  { id: "venta", label: "Venta", strapi: "Venta" },
  { id: "almacen", label: "Almacén", strapi: "Almacen" },
  { id: "renta", label: "Renta", strapi: "Renta" },
  { id: "prestamos", label: "Préstamos", strapi: "Prestamos" },
  { id: "demos", label: "Demos", strapi: "Demos" },
  { id: "pruebas", label: "Pruebas", strapi: "Pruebas" }
];

export function initAbout() {
    loadStatusCounts();
}

async function loadStatusCounts() {
  for (const s of statuses) {
    const element = document.querySelector(`#${s.id} .estado-label`);
    if (!element) continue;

    const total = await countTaurusByStatus(s.strapi);

    element.textContent = `${s.label} (${total})`;
  }
}
