import type { Maybe } from "@/lib/pending";
import { site } from "@/config/site";
import { equipamientos, nombreEq } from "@/config/p70";

const usd = new Intl.NumberFormat("es-AR", { maximumFractionDigits: 0 });
/** El número de teléfono sin cortar renglón: espacios duros y, después del guion, un "word joiner" (no se ve). */
const enUnRenglon = (t: string) => t.replace(/ /g, "\u00a0").replace(/-/g, "-\u2060");
/** "Rumbo U$D 24.133.-", como en los flyers. */
// Con espacios duros: cada precio queda entero en un renglón (Andrés, 14/12: el de Terra salía partido)
const precios = equipamientos.map((e) => `${nombreEq(e.n)}\u00a0U$D\u00a0${usd.format(e.precio as number)}.-`);

/**
 * Preguntas frecuentes del PDF que se descarga al pie de la página
 * (app/descargas/preguntas → scripts/descargas.mjs). Se responde SOLO con datos
 * confirmados (flyers del P70 y lo que dijo Andrés); lo pendiente va con
 * `falta(...)` y sale en rojo en el PDF hasta completarlo.
 */
export const faq: { q: string; a: Maybe<string> }[] = [
  {
    q: "¿Qué vehículo necesito para remolcar el P70?",
    a: "Una camioneta. El P70 es 100% de acero, ronda los 1.100 kg y está pensado exclusivamente para camionetas.",
  },
  {
    q: "¿Cuánto cuesta?",
    a: `Depende del nivel de equipamiento: ${precios.slice(0, -1).join(", ")} y ${precios.at(-1)}. Te pasamos la cotización de tu configuración por WhatsApp.`,
  },
  {
    q: "¿Qué trae de serie?",
    a: "El modelo Rumbo es el de entrada de gama. Ver ficha.",
  },
  {
    q: "¿Es homologado? ¿Tiene patente?",
    a: "Sí. El chasis es vehicular, fabricado en chapa plegada con corte láser de precisión (no es caño ni perfil de construcción), homologado y con patente.",
  },
  {
    q: "¿Cómo frena?",
    // Qué niveles traen frenos eléctricos no figura en ningún material: por ahora "los tres" (Nico, 14/12), falta confirmarlo con Andrés
    a: "Los modelos Rumbo, Terra y Cima traen frenos eléctricos que se accionan automáticamente al pisar el freno de la camioneta. Al entrar pasado a una curva, alinean rápidamente al camper detrás de la camioneta.",
  },
  {
    q: "¿A qué velocidad se puede viajar?",
    a: "La suspensión inteligente Hard & Soft fue probada en ripio y a 165 km/h en autopista: suave en los pozos para cuidar la carga del interior y estable en ruta. Igual, respetá siempre las velocidades máximas para vehículos con tráiler (80 km/h según ley).",
  },
  {
    q: "¿Cómo se comporta con frío o calor?",
    a: "Toda la carrocería de acero lleva en su interior un conjunto de 3 cuerpos, llegando a los 80 mm de aislante térmico. La pintura exterior es antirrayones. Probado en alta montaña a −7 °C sin calefacción.",
  },
  {
    q: "¿Qué trae cada nivel?",
    a: "Cada nivel lleva lo suyo: Terra tiene todo lo de Rumbo más heladera, porta equipajes, rueda de auxilio y otras cosas, y Cima lleva todo. En la página y en el catálogo de cada nivel está el listado completo.",
  },
  { q: "¿Cuánto tarda la fabricación y la entrega?", a: "Solemos tener stock. Sino, la fabricación lleva 45 días o más, según la lista de espera al momento de encargar." },
  { q: "¿Cuál es la forma de pago? ¿Hay financiación?", a: "Seña con transferencia, y se puede financiar naturalmente a medida que se va fabricando el camper." },
  { q: "¿Qué garantía tiene?", a: "2 años de garantía." },
  // En plural, como el "Escribinos al…" de abajo, y con el número, que en el PDF no aparecía (Nico, 14/12)
  { q: "¿Puedo verlo en persona?", a: `Sí. Coordinamos por mensaje, escribinos al WhatsApp: ${enUnRenglon(site.whatsapp.display)}.` },
];
