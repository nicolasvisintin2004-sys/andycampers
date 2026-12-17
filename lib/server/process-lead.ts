import "server-only";
import type { LeadInput } from "@/lib/lead-schema";
import { buildLeadRecord } from "./lead-record";
import { log } from "./log";

/**
 * Desde el 17/12 (Nico): sin planilla de Google ni avisos por mail o WhatsApp Business. El servidor solo calcula el
 * puntaje para saber si el mensaje de WhatsApp sale con ⭐ (65% o más); el puntaje no sale de acá. Todo lo demás le
 * llega a Andy en el WhatsApp que manda la persona al terminar el formulario. En el registro no quedan datos personales.
 */
export async function processLead(input: LeadInput) {
  const lead = buildLeadRecord(input);
  log("info", "lead.received", { id: lead.id, categoria: lead.categoria, puntaje: lead.puntaje, origen: lead.respuestas.origen });
  return { categoria: lead.categoria, tipoVehiculo: lead.respuestas.vehiculo.tipo };
}
