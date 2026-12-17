/**
 * Puntaje de leads (suma 100). SOLO se usa en el servidor (lib/scoring.ts):
 * el navegador nunca envía ni ve el puntaje.
 * Andrés puede ajustar estos números sin tocar la lógica.
 * Las claves son los `id` de las opciones en config/quote-questions.ts.
 */

/** ⚠ Falta confirmar con Andrés si ofrece financiación. */
export const FINANCING_OFFERED = false;

export const leadScoring = {
  aventurero: { extremo: 10, aventurero: 5, relajado: 2 },
  etapa: { activo: 30, comparando: 20, proyectando: 5 },
  inversion: { disponible: 30, organizando: 15, financiacion: 10 },
  /** Puntos de "Necesitaría financiación" cuando FINANCING_OFFERED = true. */
  financiacionSiSeOfrece: 20,
  plazo: { proximamente: 20, "3a6": 15, sin_fecha: 0 },
  equipamiento: { eq3: 5, eq2: 3, eq1: 2, asesoramiento: 2 },
  /** Marca, modelo y año del vehículo completos. */
  vehiculoCompleto: 5,
} as const;

/** Tipo de viaje, origen y texto libre NO suman: van en el mensaje de WhatsApp como contexto. */

export const umbrales = {
  /**
   * 65 o más → el mensaje de WhatsApp que se abre al terminar el formulario sale con ⭐ adelante, para que Andrés los
   * reconozca (Andrés, 14/12; antes 70). Desde el 17/12 no hay planilla ni avisos aparte (Nico).
   */
  caliente: 65,
  /** 40 a 64 → tibio. Menos de 40 → frío. Solo cambia la ⭐: los tres mandan el mismo mensaje. */
  tibio: 40,
} as const;

export type Categoria = "caliente" | "tibio" | "frio";
