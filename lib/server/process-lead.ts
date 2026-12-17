import "server-only";
import type { LeadInput } from "@/lib/lead-schema";
import { puntuar } from "@/lib/scoring";
import { log } from "./log";

/**
 * Desde el 17/12 (Nico): sin planilla de Google ni avisos por mail o WhatsApp Business. El servidor solo calcula el
 * puntaje para saber si el mensaje de WhatsApp sale con ⭐ (65% o más); el puntaje no sale de acá. Todo lo demás le
 * llega a Andy en el WhatsApp que manda la persona al terminar el formulario. En el registro no quedan datos personales.
 */
export async function processLead(input: LeadInput) {
  const { puntaje, categoria } = puntuar(input.respuestas);
  log("info", "lead.received", { categoria, puntaje, origen: input.respuestas.origen });
  return { categoria };
}
