import { isPending, type Maybe } from "@/lib/pending";

/**
 * TODO lo del P70 en un solo archivo: precio, los 3 equipamientos, los 5 colores,
 * los videos del selector, la ficha técnica y el equipamiento de serie.
 *
 * Solo existe la versión ACERO 100% (exclusiva para camionetas).
 * Lo que Andrés todavía no pasó va con `falta("…")` y se ve como cartel rojo.
 */

/* ───────────────────────── Precio ───────────────────────── */

/** Sobre esto se suman los equipamientos de cada nivel (audio de Andrés del 4/11). Cada nivel tiene su precio.
 *  16.500 desde el 16/12 (antes 17.500): con el recargo de abajo da justo los precios nuevos que pasó Andrés
 *  (Rumbo 25.133, Terra 29.708 y Cima 34.248). */
export const precioBase = 16500;
/** Lo que Andrés le suma a Rumbo y a Terra sobre la suma natural (audio del 16/12): así, comprar un nivel más bajo y
 *  agregarle los opcionales después sale más caro que comprar el nivel que ya los trae. */
export const recargoNivel: Record<number, number> = { 1: 2000, 2: 2000, 3: 0 };
export const moneda = "USD";

/* ───────────────────────── Qué lleva cada nivel (flyers marcados por Andrés) ───────────────────────── */

export interface ItemEquipamiento {
  nombre: string;
  detalle?: string;
  /** USD, el del flyer. No se muestra: solo suma al precio del nivel. */
  precio: number;
  /** Desde qué nivel viene: Rumbo (1), Terra (2) o solo Cima (3). */
  desde: 1 | 2 | 3;
  /**
   * Foto chica al lado del opcional en el configurador: public/media/p70/opcionales/<foto>.webp (160 × 160). Recortes de
   * las fotos reales de Andrés y de su Instagram (entregas/23-12/opcionales/recortes.py). Sin foto, el renglón va sin.
   */
  foto?: string;
}

/**
 * Andrés marcó los flyers de opcionales con el nombre de cada nivel: lo que no
 * está tachado es lo que ese nivel lleva (no son opcionales ni se venden aparte).
 * Cima lleva todo lo de los dos flyers. El precio de cada nivel es `precioBase`
 * más los precios de lo que lleva, sumados de a uno, sin el 8% de descuento.
 * Los nombres con `desde: 3` están tapados por la marca en los dos flyers (los
 * precios se leen): se confirman con el flyer limpio.
 */
export const itemsEquipamiento: ItemEquipamiento[] = [
  { nombre: "Aireador de techo eléctrico", detalle: "Extractor ventilador, muy recomendable. No es aire acondicionado pero es suficiente.", precio: 440, desde: 1 },
  { nombre: "Batería 1536 W", detalle: "Con picos de 1800 W", precio: 1960, desde: 1 },
  { nombre: "Panel solar 150 W y conexiones", detalle: "Recupera la batería en 2 horas del uso nocturno", precio: 620, desde: 1 },
  { nombre: "Bacha en mesada", detalle: "Tanque de 100 litros, bomba de agua automática y entrada. Conexiones y chapones protectores.", precio: 730, desde: 1 },
  { nombre: "Extensión de mesada", detalle: "Adaptador para usar el portón del espacio técnico como ampliación de la mesada de cocina", precio: 83, desde: 1 },
  { nombre: "Puerta segunda completa", precio: 1120, desde: 1 },
  { nombre: "Toberas para el guardado del calzado", precio: 540, desde: 1 },
  { nombre: "Enganche multidireccional extremo", detalle: "Mayor seguridad", precio: 660, desde: 1 },
  { nombre: "Chapón cubre chasis", precio: 235, desde: 1 },
  { nombre: "Ganchos de desatasco", detalle: "x2 unidades", precio: 55, desde: 1 },
  { nombre: "Trabas para puertas contra el viento", detalle: "x2 unidades", precio: 64, desde: 1 },
  { nombre: "Luz LED en espacio técnico de herramientas", precio: 44, desde: 1 },
  { nombre: "Tercera luz de stop", precio: 82, desde: 1 },

  { nombre: "Heladera Dometic a medida", precio: 1560, desde: 2, foto: "heladera-dometic" },
  { nombre: "Rack porta heladera con desplazamientos", precio: 280, desde: 2, foto: "rack-porta-heladera" },
  { nombre: "Baulera frontal de guardado", precio: 720, desde: 2, foto: "baulera-frontal" },
  { nombre: "Porta equipajes", detalle: "Preparado para sujetar toldo y baño o poner bicicletas", precio: 520, desde: 2, foto: "porta-equipajes" },
  { nombre: "Rueda de auxilio, cubierta y llanta", precio: 760, desde: 2, foto: "rueda-auxilio" },
  { nombre: "Cubiertas más grandes", detalle: "De 740 a 810 mm de diámetro", precio: 460, desde: 2, foto: "cubiertas" },
  { nombre: "Embellecedor para llantas", detalle: "x2 unidades", precio: 95, desde: 2, foto: "embellecedor" },
  { nombre: "Pie rebatible", detalle: "x2 unidades", precio: 180, desde: 2, foto: "pie-rebatible" },

  { nombre: "Toldo 270 grados", precio: 680, desde: 3, foto: "toldo-270" },
  { nombre: "Luces LED en toldo", precio: 440, desde: 3, foto: "luces-led-toldo" },
  { nombre: "Cerramiento lateral 270 grados", precio: 880, desde: 3, foto: "cerramiento-lateral" },
  { nombre: "Baño plegable", detalle: "Te podés dar una ducha y también ponerle el inodoro químico adentro", precio: 480, desde: 3, foto: "bano-plegable" },
  { nombre: "Duchador baulera con calefón de agua caliente", detalle: "Con porta garrafa", precio: 840, desde: 3, foto: "duchador" },
  { nombre: "Cocina baulera completa", detalle: "Con porta garrafa", precio: 720, desde: 3, foto: "cocina-baulera" },
  { nombre: "Techo panorámico con apertura y luz", detalle: "Le da amplitud, para ver las estrellas de noche", precio: 820, desde: 3, foto: "techo-panoramico" },
  { nombre: "Freno de mano mecánico", precio: 1140, desde: 3, foto: "freno-de-mano" },
  { nombre: "Pava eléctrica", precio: 120, desde: 3, foto: "pava-electrica" },
  { nombre: "Funda para el camper", precio: 420, desde: 3, foto: "funda" },
];

/** Todo lo que trae el nivel. */
export const incluidos = (n: number) => itemsEquipamiento.filter((o) => o.desde <= n);
/** Lo que este nivel suma al anterior. */
export const nuevosEn = (n: number) => itemsEquipamiento.filter((o) => o.desde === n);
/** Precio final del nivel: la base más todo lo que lleva, más el recargo del nivel. */
const precioNivel = (n: number) => incluidos(n).reduce((total, o) => total + o.precio, precioBase) + (recargoNivel[n] ?? 0);
/** "Desde USD …" del hero, las preguntas y los buscadores: el precio de Rumbo. */
export const precioDesde = precioNivel(1);

/* ───────────────────────── Equipamientos (3 niveles) ───────────────────────── */

export interface Stats {
  /** 0 a 100. */
  autonomia: number;
  confort: number;
  offroad: number;
}

export interface Equipamiento {
  /** 1 a 3: es el número que va en el nombre del video (p70-eq{n}-…). */
  n: 1 | 2 | 3;
  /** Es lo único que se ve en la pestaña del selector. */
  nombre: Maybe<string>;
  /** Para las pestañas en mobile (8–10 caracteres). */
  nombreCorto: Maybe<string>;
  /**
   * Cómo se llama en el nombre grande del configurador, arriba del precio (en la compu y en el celu). Sin esto va el
   * nombre. Nico, 23/12: "Versión Terra" solo en Terra y solo ahí; los botones, el resumen y los folletos siguen "Terra".
   */
  titulo?: string;
  /** Precio final de este nivel, en USD (va arriba del panel, no "desde"). */
  precio: Maybe<number>;
  /** Una línea debajo del precio. No va a haber (Nico, 23/12): si algún día llega, se carga acá y aparece sola. */
  descripcion?: string;
  /** Debajo del nombre, en el folleto del nivel (Andrés, 14/12: "Entrada de gama" en Rumbo). */
  gama?: string;
  /**
   * Barras de "stats" tipo juego. `null` = no se muestran (así quedan hasta que
   * Andrés defina los valores de los 3 equipamientos).
   */
  stats: Stats | null;
}

/** Los 3 niveles, de más base a más completo. Qué trae cada uno sale de `itemsEquipamiento`. */
export const equipamientos: Equipamiento[] = [
  {
    n: 1,
    nombre: "Rumbo",
    nombreCorto: "Rumbo",
    precio: precioNivel(1),
    gama: "Entrada de gama",
    stats: null,
  },
  {
    n: 2,
    nombre: "Terra",
    nombreCorto: "Terra",
    titulo: "Versión Terra",
    precio: precioNivel(2),
    stats: null,
  },
  {
    n: 3,
    nombre: "Cima",
    nombreCorto: "Cima",
    precio: precioNivel(3),
    stats: null,
  },
];

/* ───────────────────────── Colores (5) ───────────────────────── */

export interface ColorP70 {
  /**
   * Va en la URL compartida (?color=…) y en el nombre del video (p70-eq1-{id}).
   * Minúsculas, sin espacios ni tildes: "verde", "gris-grafito".
   */
  id: string;
  nombre: Maybe<string>;
  /** Color de la muestra: el mismo tono que lleva el giro 3D de ese color. */
  hex: string;
}

export const colores: ColorP70[] = [
  // Nombres y orden de Andrés (13/11). Los códigos exactos no van a llegar (Nico, 23/12): quedan los tonos de los
  // giros 3D (30/11): naranja y amarillo medidos en las fotos reales, verde el esmeralda de las fotos del 19/11,
  // azul y blanco elegidos (no hay foto).
  // El id no cambia aunque cambie el orden: lo usan los videos y los links compartidos.
  { id: "c1", nombre: "Naranja Misiones", hex: "#e2480f" },
  { id: "c2", nombre: "Verde Entre Ríos", hex: "#097360" },
  { id: "c3", nombre: "Amarillo Santa Fe", hex: "#d99a14" },
  { id: "c5", nombre: "Azul Antártico", hex: "#1f6fb4" },
  { id: "c4", nombre: "Blanco Bariloche", hex: "#f0efea" },
];

/** Combinación con la que arranca el selector (sin link compartido). Arranca en verde, el color de la marca. */
export const inicial = { eq: 1, color: "c2" } as const;

/* ───────────────────────── Videos del selector (15) ─────────────────────────
   Un video por combinación: p70-eq{n}-{color}.mp4 y .webm, más el poster .jpg.
   Viven en un CDN (NEXT_PUBLIC_MEDIA_BASE_URL); sin esa variable se sirven
   desde /public/media (solo para desarrollo y la demo). */

export const videoSelector = {
  /**
   * Versión de los videos y posters: va en la URL (?v=…). Subila cada vez que se
   * reemplazan los archivos con los mismos nombres, si no los navegadores siguen
   * mostrando los viejos que tienen guardados.
   */
  version: 8, // 7: Rumbo sin los rieles de la lanza (Nico, 02/12) · 8: posters de frente, como el croquis (Nico, 21/12)
  /** Duración de TODOS los videos, en segundos (deben ser iguales). Más largo = gira más lento. */
  duracion: 14,
  /**
   * Segundo del giro en el que arranca el video la primera vez: el camper apuntando para adelante, como en el croquis
   * (Nico, 21/12). Es el cuadro 81 de 420 (vuelta 0,193); los posters son ese mismo cuadro (entregas/21-12/posters).
   */
  inicio: 2.7,
  /**
   * Fondo liso de los renders (un estudio claro, como los renders de los flyers):
   * TIENE que ser este hex para que el video se funda con la pantalla. Es el
   * mismo que --color-estudio en globals.css.
   */
  fondo: "#ebe8e3",
  /**
   * Los renders traen su propia base (la brújula): la web no dibuja el pedestal.
   * Con `false` la web dibuja el suyo encima del video (components/selector/Pedestal).
   */
  renderIncludesFloor: true,
  /** Altura del contacto de las ruedas con el piso, como fracción del alto del cuadro. */
  pisoY: 0.66,
  /**
   * Pedestal de la web, medido sobre el encuadre de los renders (lo imprime
   * scripts/generate-placeholder-videos). rx: radio horizontal / ancho del cuadro;
   * frente y fondo: cuánto baja y sube la elipse del piso / alto del cuadro.
   */
  pedestal: { rx: 0.285, frente: 0.177, fondo: 0.116 },
  /**
   * Celu: cada nivel, quieto, queda a `distanciaCelu` del precio (Nico, 07/12: "que queden a 10 px todos"). Cada uno
   * sube lo suyo (el Rumbo es el más bajo): al cambiar de nivel, el camper y el disco se deslizan. `espacioCelu` es el
   * espacio que queda sin subirlo: en vw porque crece con el camper, y su tope en px porque desde 506 px de ancho el
   * camper ya no crece. Medido con entregas/07-12/calibrar.mjs; si cambian los videos o el selector, medir de nuevo.
   * Girando, en el momento más alto, el camper se mete un poco detrás del precio (el Cima, unos 8 px).
   */
  distanciaCelu: 10,
  // Medido de nuevo el 21/12 con los posters de frente (entregas/21-12/giro/quieto.mjs)
  espacioCelu: { 1: { vw: 5.9, tope: 29.5 }, 2: { vw: 3.8, tope: 18.8 }, 3: { vw: 3.55, tope: 17.5 } } as Record<number, { vw: number; tope: number }>,
  /**
   * `true` mientras se usen los videos generados por scripts/generate-placeholder-videos.
   * Desde el 30/11 son los giros del modelo 3D del P70 (Rumbo, Terra y Cima en los 5 colores), que Andrés aprobó.
   */
  sonDemo: false,
} as const;

export const MEDIA_BASE = (process.env.NEXT_PUBLIC_MEDIA_BASE_URL || "/media").replace(/\/$/, "");

export type Resolucion = "desktop" | "mobile";

export const nombreVideo = (eq: number, color: string) => `p70-eq${eq}-${color}`;

export const videoUrl = (eq: number, color: string, res: Resolucion, ext: "mp4" | "webm") =>
  `${MEDIA_BASE}/p70/${res}/${nombreVideo(eq, color)}.${ext}?v=${videoSelector.version}`;

export const posterUrl = (eq: number, color: string) => `${MEDIA_BASE}/p70/posters/${nombreVideo(eq, color)}.jpg?v=${videoSelector.version}`;

/** Foto del folleto de cada nivel (en verde): el mismo giro, pero más de frente que el poster (vuelta 0,2), así se ve la baulera
 *  de adelante (Andrés, 15/12). Sale de `render.mjs angulos --vueltas=0.2` (entregas/15-12/folleto-angulo). */
export const fotoFolleto = (eq: number) => `${MEDIA_BASE}/p70/folleto/p70-eq${eq}-folleto.jpg?v=2`;

/* ───────────────────────── Helpers de texto ───────────────────────── */

const pad = (n: number) => String(n).padStart(2, "0");

/** Nombre legible aunque falte el dato (para WhatsApp y analítica). */
export const nombreEq = (n: number) => {
  const e = equipamientos.find((x) => x.n === n);
  return e && !isPending(e.nombre) ? e.nombre : `Equipamiento ${pad(n)}`;
};
export const nombreColor = (id: string) => {
  const i = colores.findIndex((x) => x.id === id);
  const c = colores[i];
  return c && !isPending(c.nombre) ? c.nombre : `Color ${pad(i + 1)}`;
};
export const hexColor = (c: ColorP70) => c.hex;

export const getEq = (n: unknown) => equipamientos.find((e) => e.n === Number(n));

/** "Rumbo" → "rumbo": nombre de archivo del catálogo descargable de cada nivel. */
export const slugEq = (n: number) =>
  nombreEq(n)
    .normalize("NFD")
    .replace(/[̀-ͯ]/g, "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/(^-|-$)/g, "");

/** Archivos que genera scripts/descargas.mjs en /public/descargas. */
export const descargas = {
  preguntas: "/descargas/andycampers-p70-preguntas-frecuentes.pdf",
  catalogo: (n: number) => `/descargas/andycampers-p70-${slugEq(n)}.jpg`,
};
export const getColor = (id: unknown) => colores.find((c) => c.id === id);

/* ───────────────────────── Ficha técnica (versión Acero) ───────────────────────── */

export interface FilaFicha {
  label: string;
  valor: Maybe<string>;
}

/**
 * Chasis, suspensión, frenos, aislamiento y portones no se repiten acá: los
 * cuentan las piezas del plano (components/p70/P70Drawing → hotspots).
 */
export const ficha: { grupo: string; filas: FilaFicha[] }[] = [
  {
    grupo: "General",
    filas: [
      // Andrés (14/11): sin "Carga útil" ni "Circulación" (lo de circulación lo define después).
      { label: "Construcción", valor: "Acero 100%, como tu camioneta" },
      { label: "Remolque", valor: "Exclusivo para camionetas" },
      { label: "Peso aproximado", valor: "1.100 kg" },
      { label: "Tanque de agua", valor: "100 litros" },
      { label: "Capacidad de personas", valor: "2, con posibilidad de extender a 4 con carpa de techo" },
      { label: "Terminación", valor: "Pintura antirrayones" },
    ],
  },
  {
    grupo: "Medidas",
    filas: [
      // Ancho corregido por Andrés (27/11): 2,16 m. Alto: 2,21 m (Nico, 02/12; antes 2,10 m)
      { label: "Exteriores", valor: "Largo 4 m · ancho 2,16 m · alto 2,21 m (según el equipamiento, con o sin toldo)" },
      { label: "Interiores", valor: "Colchón de 2,06 × 1,40 m" },
    ],
  },
  {
    grupo: "Compra",
    filas: [
      { label: "Garantía", valor: "2 años" },
      { label: "Fabricación y entrega", valor: "Solemos tener stock; si no, 45 días o más según la lista de espera al momento de encargar" },
      { label: "Forma de pago", valor: "Seña con transferencia, y se puede financiar naturalmente a medida que se va fabricando el camper" }, // Andrés, 14/12
    ],
  },
];

/** De serie en todos los P70 (flyer "Presentación"). */
export const equipamientoDeSerie = [
  "Mobiliario de dormitorio con placar de 6 puertas y 6 compartimentos",
  "4 tomas de 220 V con luz LED y cargador de celulares",
  "Mesada y alacenas de 4 puertas en la cocina, con luz LED",
  "Puerta lateral con ventana",
  "Ventanas importadas con apertura, mosquitero y cortina",
  "2 portones traseros: cocina y espacio técnico",
];
