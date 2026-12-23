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

/* Cada respuesta, dicha como la diría la persona (Andrés, 23/12: "que aparezca redactado como un diálogo, directamente
   las respuestas", sin "Nombre:", "Inversión:", etc.). Las que ya son una frase en primera persona van tal cual. */
const ARTICULO: Record<string, string> = { camioneta: "una", suv: "un", auto: "un" };
const AVENTURERO: Record<string, string> = { relajado: "relajado", aventurero: "aventurero", extremo: "extremo (off-road, 4x4)" };
const VIAJE: Record<string, string> = {
  escapadas: "escapadas de fin de semana",
  largos: "viajes largos",
  deportes: "deportes / kitesurf",
  offroad: "off-road, aventura, pesca y caza",
};
const PLAZO: Record<string, string> = {
  proximamente: "Lo quiero comprar próximamente.",
  "3a6": "Lo quiero comprar dentro de 3 a 6 meses.",
  sin_fecha: "Todavía no tengo una fecha definida para comprarlo.",
};
const ORIGEN: Record<string, string> = {
  instagram: "Los conocí por Instagram.",
  recomendacion: "Los conocí por recomendación de alguien.",
  youtube_redes: "Los conocí por YouTube / redes.",
  google: "Los conocí por Google.",
  personalmente: "Los conocí porque vi uno personalmente.",
};
const frase = (t: string) => {
  const x = t.trim();
  return x ? (/[.!?…]$/.test(x) ? x : `${x}.`) : "";
};

/** El mensaje entero: el P70 que armó (con ⭐ si sacó 65% o más) y abajo, en un párrafo, quién es y qué respondió. */
export function mensajeFormulario(sel: { eq: number; color: string; opcionales?: string[] }, d: DatosFormulario, destacado = false) {
  const r = d.respuestas;
  const c = d.contacto;
  const v = r.vehiculo ?? {};
  const lugar = [c.localidad.trim(), c.provincia].filter(Boolean).join(", ");
  const auto = [v.marca, v.modelo, v.anio].map((x) => x?.trim()).filter(Boolean).join(" ");
  const tipo = tiposVehiculo.find((t) => t.id === v.tipo);
  const aventurero = (r.aventurero && AVENTURERO[r.aventurero]) || "";
  const viaje = (r.viaje && VIAJE[r.viaje]) || "";
  const partes = [
    c.nombre.trim() && `Soy ${c.nombre.trim()}${lugar ? `, de ${lugar}` : ""}.`,
    tipo || auto ? `Tengo ${tipo ? `${ARTICULO[tipo.id] ?? "un"} ${tipo.label === tipo.label.toUpperCase() ? tipo.label : tipo.label.toLowerCase()}` : "un vehículo"}${auto ? ` ${auto}` : ""}.` : "",
    aventurero && viaje
      ? `Me considero ${aventurero} y lo quiero para ${viaje}.`
      : aventurero
        ? `Me considero ${aventurero}.`
        : viaje && `Lo quiero para ${viaje}.`,
    frase(opcion("etapa", r.etapa)),
    frase(opcion("inversion", r.inversion)),
    (r.plazo && PLAZO[r.plazo]) || "",
    // Solo si no eligió un nivel: si eligió uno, ya va arriba en "Me interesa el P70 con…"
    r.equipamiento === "asesoramiento" ? "Todavía no sé qué equipamiento, quiero que me asesoren." : "",
    (r.origen && ORIGEN[r.origen]) || "",
    frase((r.comentario ?? "").replace(/\s*\n+\s*/g, " ")),
    c.email.trim() && `Mi mail es ${c.email.trim()}.`,
  ].filter(Boolean);
  return `${mensajeGracias(sel, destacado)}${partes.length ? `\n\n${partes.join(" ")}` : ""}`;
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
