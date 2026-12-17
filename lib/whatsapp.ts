import { equipamientos, itemsEquipamiento, nombreColor, nombreEq } from "@/config/p70";
import { preguntas, tiposVehiculo } from "@/config/quote-questions";

const usd = new Intl.NumberFormat("es-AR", { maximumFractionDigits: 0 });

/**
 * Los opcionales que tildó en el configurador, uno por renglón, y el total (Nico, 17/12: a Andrés le llegan solo
 * por este mensaje, no a la planilla ni al mail). Sin opcionales no agrega nada.
 */
function conOpcionales(sel: { eq: number; opcionales?: string[] }) {
  const extras = itemsEquipamiento.filter((o) => o.desde > sel.eq && sel.opcionales?.includes(o.nombre));
  if (!extras.length) return "";
  const precio = equipamientos.find((e) => e.n === sel.eq)?.precio;
  const total = typeof precio === "number" ? precio + extras.reduce((t, o) => t + o.precio, 0) : null;
  const lista = extras.map((o) => `- ${o.nombre}`).join("\n");
  return `, más ${extras.length} ${extras.length === 1 ? "opcional" : "opcionales"}:\n${lista}${total ? `\nTotal: U$D ${usd.format(total)}` : ""}`;
}

/** Mensajes precargados de WhatsApp. Incluyen la configuración elegida cuando la hay. */
export function mensajeWhatsApp(sel?: { eq: number; color: string; elegida: boolean; opcionales?: string[] }) {
  if (!sel?.elegida) return "Hola Andy, vengo de la web. Me interesa el P70";
  return `Hola Andy, vengo de la web. Me interesa el P70 con ${nombreEq(sel.eq)} en ${nombreColor(sel.color)}${conOpcionales(sel)}`;
}

/**
 * Lo que el formulario deja guardado para la pantalla de gracias: categoría, nivel, color, opcionales y el mensaje
 * completo de WhatsApp (nunca el puntaje). `abrir` = que la pantalla de gracias abra WhatsApp sola, una sola vez.
 */
export const GRACIAS_KEY = "p70:gracias";

/** En /gracias: si quien completó el formulario sacó 65% o más (su WhatsApp sale con ⭐). */
export function esDestacado() {
  try {
    return JSON.parse(sessionStorage.getItem(GRACIAS_KEY) ?? "{}").categoria === "caliente";
  } catch {
    return false;
  }
}

/**
 * Al terminar el formulario, todos ven el botón de WhatsApp con este mensaje. Los que sacan 65% o más (categoría
 * "caliente") lo mandan con ⭐ adelante, así Andrés sabe de entrada quiénes están más cerca de comprar (Andrés, 14/12).
 */
export function mensajeGracias(sel?: { eq: number; color: string; opcionales?: string[] }, destacado = false) {
  const texto = sel
    ? `Hola Andy, acabo de completar el formulario en la web. Me interesa el P70 con ${nombreEq(sel.eq)} en ${nombreColor(sel.color)}${conOpcionales(sel)}`
    : "Hola Andy, acabo de completar el formulario en la web";
  return destacado ? `⭐ ${texto}` : texto;
}

/* ───────────────────────── Mensaje del formulario (Nico, 17/12) ─────────────────────────
   Sin planilla ni mail: al terminar el formulario se abre WhatsApp con todo escrito y la persona se lo manda a Andy. */

export interface DatosFormulario {
  respuestas: Partial<Record<"aventurero" | "viaje" | "etapa" | "inversion" | "plazo" | "equipamiento" | "origen", string>> & {
    comentario?: string;
    vehiculo?: { tipo?: string; marca?: string; modelo?: string; anio?: string };
  };
  contacto: { nombre: string; email: string; localidad: string; provincia: string };
}

/** El texto de la opción elegida, sin el detalle chico ("Aventurero", no "Aventurero · Me animo al ripio…"). */
const opcion = (id: string, valor?: string) => {
  const p = preguntas.find((x) => x.id === id);
  return (p?.tipo === "opciones" && p.opciones.find((o) => o.id === valor)?.label) || "";
};

/** El mensaje entero: el P70 que armó (con ⭐ si sacó 65% o más) y abajo sus datos y respuestas, uno por renglón. */
export function mensajeFormulario(sel: { eq: number; color: string; opcionales?: string[] }, d: DatosFormulario, destacado = false) {
  const r = d.respuestas;
  const c = d.contacto;
  const v = r.vehiculo ?? {};
  const vehiculo = [tiposVehiculo.find((t) => t.id === v.tipo)?.label, v.marca, v.modelo, v.anio].map((x) => x?.trim()).filter(Boolean).join(" ");
  const datos: [string, string][] = [
    ["Nombre", c.nombre.trim()],
    ["Localidad", [c.localidad.trim(), c.provincia].filter(Boolean).join(", ")],
    ["Email", c.email.trim()],
    ["Vehículo", vehiculo],
    ["Qué tan aventurero", opcion("aventurero", r.aventurero)],
    ["Tipo de viaje", opcion("viaje", r.viaje)],
    ["Cómo encaro la compra", opcion("etapa", r.etapa)],
    ["Inversión", opcion("inversion", r.inversion)],
    ["Cuándo lo quiero", opcion("plazo", r.plazo)],
    // Solo si no eligió un nivel: si eligió uno, ya va arriba en "Me interesa el P70 con…"
    ["Equipamiento", r.equipamiento === "asesoramiento" ? opcion("equipamiento", r.equipamiento) : ""],
    ["Cómo los conocí", opcion("origen", r.origen)],
    ["Comentario", (r.comentario ?? "").trim().replace(/\s*\n+\s*/g, " ")],
  ];
  const lineas = datos.filter(([, x]) => x).map(([k, x]) => `- ${k}: ${x}`);
  return `${mensajeGracias(sel, destacado)}\n\nMis datos:\n${lineas.join("\n")}`;
}

/** El mensaje que dejó armado el formulario (para el botón de /gracias y la barra de arriba). */
export function mensajeGuardado(): string | null {
  try {
    const m = JSON.parse(sessionStorage.getItem(GRACIAS_KEY) ?? "{}").mensaje;
    return typeof m === "string" && m ? m : null;
  } catch {
    return null;
  }
}
