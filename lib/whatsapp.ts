import { nombreColor, nombreEq } from "@/config/p70";

/** Mensajes precargados de WhatsApp. Incluyen la configuración elegida cuando la hay. */
export function mensajeWhatsApp(sel?: { eq: number; color: string; elegida: boolean }) {
  if (!sel?.elegida) return "Hola Andy, vengo de la web. Me interesa el P70";
  return `Hola Andy, vengo de la web. Me interesa el P70 con ${nombreEq(sel.eq)} en ${nombreColor(sel.color)}`;
}

/** Lo que el formulario deja guardado para la pantalla de gracias (categoría, nivel y color; nunca el puntaje). */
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
export function mensajeGracias(sel?: { eq: number; color: string }, destacado = false) {
  const texto = sel
    ? `Hola Andy, acabo de completar el formulario en la web. Me interesa el P70 con ${nombreEq(sel.eq)} en ${nombreColor(sel.color)}`
    : "Hola Andy, acabo de completar el formulario en la web";
  return destacado ? `⭐ ${texto}` : texto;
}
