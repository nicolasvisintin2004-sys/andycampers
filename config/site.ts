import { type Maybe } from "@/lib/pending";

/**
 * Datos del negocio. Lo que falta se carga como `falta("…")` y se ve en el
 * sitio como un CARTEL ROJO. Para completarlo, reemplazá la llamada por el dato.
 * Los datos del P70 (equipamientos, colores, ficha) están en config/p70.ts.
 */
export const site = {
  /**
   * Muestra el cartel rojo "DEMO" arriba de todo y pide a Google que no indexe.
   * Para publicar: NEXT_PUBLIC_DEMO=false en el hosting (y sin datos pendientes).
   */
  demo: process.env.NEXT_PUBLIC_DEMO !== "false",
  name: "andycampers",
  /** Razón social y CUIT, para la política de privacidad. Los pasa Andrés: mientras tanto la página no los nombra (Nico, 23/12). */
  legalName: null as string | null,
  /** Base de canonical, sitemap y vistas previas. En Netlify la define el build con $URL. */
  url: process.env.NEXT_PUBLIC_SITE_URL || "https://andycampers.com.ar",
  dominio: "andycampers.com.ar",
  lema: "Descubrí la vida que querés vivir, moviéndote!",
  locale: "es_AR",

  owner: { nombre: "Andrés", apodo: "Andy" },

  whatsapp: {
    number: "5493415641103",
    display: "+54 9 341 564-1103",
    /** Como lo escribe Andrés, para el pie. */
    local: "341 564-1103",
    /** Para JSON-LD (formato internacional con guiones). */
    e164: "+54-9-341-564-1103",
  },

  social: {
    instagram: "https://www.instagram.com/andycampers/",
    instagramHandle: "@andycampers",
    facebook: "https://www.facebook.com/p/Andycampers-100063702243817/" as Maybe<string>,
    /** No tiene (Nico, 23/12). */
    youtube: null as string | null,
  },

  /** La dirección y el horario de la fábrica no se publican: las visitas se coordinan por mensaje. */
  visitas: {
    texto: "Coordinamos por mensaje, escribinos al WhatsApp:",
    mensaje: "Hola Andy, quiero coordinar una visita a la fábrica para ver el P70",
  },
  /** Ruta del logo en vector dentro de /public, ej. "/logo-andycampers.svg". No va a haber (Nico, 23/12): queda el wordmark. */
  logoSvg: null as string | null,

  comercial: {
    plazos: "Solemos tener stock; si no, 45 días o más según la lista de espera al momento de encargar" as Maybe<string>,
    formaDePago: "Efectivo o financiación total" as Maybe<string>,
    financiacion: "Financiación total" as Maybe<string>,
    garantia: "2 años" as Maybe<string>,
  },

  credito: { texto: "Diseño y desarrollo: Visintin Studio", url: "https://visintinstudio.com.ar" as string | null },
} as const;

/**
 * Link para abrir WhatsApp con el mensaje escrito. Directo a api.whatsapp.com/send y no por wa.me: wa.me redirige ahí
 * y en Android esa redirección rompía la ⭐ (le llegaba a Andrés como ◆, video del 23/12).
 */
export const waLink = (text?: string, number: string = site.whatsapp.number) =>
  `https://api.whatsapp.com/send?phone=${number}${text ? `&text=${encodeURIComponent(text)}` : ""}`;
