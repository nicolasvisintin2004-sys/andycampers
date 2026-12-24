"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import {
  colores,
  MEDIA_BASE,
  equipamientoDeSerie,
  equipamientos,
  hexColor,
  incluidos,
  itemsEquipamiento,
  nombreColor,
  nombreEq,
  videoSelector,
  type Equipamiento,
  type ItemEquipamiento,
} from "@/config/p70";
import { isPending } from "@/lib/pending";
import { alternarOpcional, ciclarColor, ciclarEq, linkCompartir, setSeleccion, useSeleccion } from "@/lib/selection";
import { track } from "@/lib/analytics";
import { blip, haptic, setSound, soundEnabled } from "@/lib/ui-sound";
import { Missing } from "@/components/ui/Missing";
import { IconShare, IconSound, IconSoundOff, IconChevron, IconClose, IconCheck } from "@/components/ui/Icons";
import { Stage, type StageHandle } from "./Stage";
import { ConP70 } from "@/components/ui/LogoP70";
import { TextoStrong } from "@/components/ui/Strong";

const pad = (n: number) => String(n).padStart(2, "0");

/** Alto de la barra de contactos fija (--bar-h), para que el scroll no deje nada debajo. */
const barra = () => parseFloat(getComputedStyle(document.documentElement).getPropertyValue("--bar-h")) || 0;

/**
 * Lleva a una sección (debajo de la barra fija) con el desplazamiento nativo del
 * navegador; si la página cambió de alto en el camino, corrige al llegar.
 */
export function irA(id: string) {
  const target = document.getElementById(id);
  if (!target) return;
  const offset = -barra();
  const fuera = () => Math.abs(target.getBoundingClientRect().top + offset) > 2;
  const smooth = !matchMedia("(prefers-reduced-motion: reduce)").matches;
  const go = () => window.scrollTo({ top: window.scrollY + target.getBoundingClientRect().top + offset, behavior: smooth ? "smooth" : "auto" });
  go();
  if (smooth) setTimeout(() => fuera() && go(), 1200);
}

const usd = new Intl.NumberFormat("es-AR", { maximumFractionDigits: 0 });
/** Precio con el formato de los flyers: "U$D 16.500.-". */
export const precioFlyer = (n: number) => `U$D ${usd.format(n)}.-`;
const nombre = (e: Equipamiento) => (isPending(e.nombre) ? nombreEq(e.n) : e.nombre);
/**
 * En el configurador, donde el nivel aparece solo, va "P70 versión Rumbo / Terra / Cima" (audio de Andrés del 23/12; Nico:
 * solo en el configurador). Los botones siguen con el nombre solo, con "Versiones" al lado; los folletos, la comparación,
 * la página de gracias y los mensajes de WhatsApp quedan como estaban.
 */
const titulo = (e: Equipamiento) => `P70 versión ${nombre(e)}`;
/**
 * El nombre del nivel en el configurador, con "versión" fino, con la letra del precio (Nico, 24/12). `conP70`: el P70
 * adelante (botón "Ver qué incluye" y barra de abajo). Sin él va solo "versión Terra" (debajo de "Elegí tu P70", en la
 * compu y en la hoja), y ahí `chico` achica "versión".
 */
function Version({ eq, conP70 = false, chico = false }: { eq: Equipamiento; conP70?: boolean; chico?: boolean }) {
  return (
    <>
      {conP70 && (
        <>
          <ConP70 texto="P70" />{" "}
        </>
      )}
      <span className={`font-light ${chico ? "text-[0.8em]" : ""}`}>versión</span> {nombre(eq)}
    </>
  );
}
/**
 * "Elegí tu P70" (antes "Armá tu P70"): el camper girando en un estudio claro (como los renders de los
 * flyers), los 3 niveles pegados abajo del camper y los colores debajo.
 * Pocas palabras: el nombre del nivel, su precio y lo que incluye.
 * Desktop: el detalle del nivel a la izquierda. Mobile: el detalle en una hoja
 * inferior y el CTA en una barra fija.
 */
export function Selector() {
  const sel = useSeleccion();
  const stage = useRef<StageHandle>(null);
  const section = useRef<HTMLElement>(null);
  const [scanKey, setScanKey] = useState(0);
  const [sound, setSoundState] = useState(false);
  const [sheet, setSheet] = useState(false);
  const [barVisible, setBarVisible] = useState(false);
  const [montado, setMontado] = useState(false);
  const [toast, setToast] = useState<string | null>(null);
  const eq = equipamientos.find((e) => e.n === sel.eq) ?? equipamientos[0];
  // Configurador (Andrés, 16/12): lo que el nivel no trae se tilda aparte y el precio cambia solo.
  const extras = itemsEquipamiento.filter((o) => o.desde > eq.n && sel.opcionales.includes(o.nombre));
  const total = isPending(eq.precio) ? null : eq.precio + extras.reduce((t, o) => t + o.precio, 0);

  useEffect(() => setSoundState(soundEnabled()), []);
  useEffect(() => setMontado(true), []);

  // Barra fija de mobile: aparece al entrar a "Armá tu P70" (con ~200 px de la sección a la vista) y se queda
  // mientras estés en ella; se va recién cuando los colores suben por arriba de la pantalla (Andrés, 14/11).
  useEffect(() => {
    const el = section.current;
    if (!el) return;
    const io = new IntersectionObserver(([e]) => setBarVisible(e.isIntersecting), { rootMargin: "-120px 0px -200px 0px" });
    io.observe(el);
    return () => io.disconnect();
  }, []);

  const elegir = useCallback(
    (next: { eq?: number; color?: string }, via: "click" | "teclado" | "swipe" = "click") => {
      const eqN = next.eq ?? sel.eq;
      const colorId = next.color ?? sel.color;
      if (eqN === sel.eq && colorId === sel.color) return;
      stage.current?.markClick();
      setSeleccion({ eq: eqN, color: colorId });
      setScanKey((k) => k + 1);
      blip("select");
      if (via !== "teclado") haptic();
      if (next.eq !== undefined && next.eq !== sel.eq) track("select_equipment", { equipamiento: eqN, via });
      if (next.color !== undefined && next.color !== sel.color) track("select_color", { color: colorId, via });
    },
    [sel.eq, sel.color],
  );

  // Teclado: ← → nivel, ↑ ↓ color (con el foco dentro del selector).
  const onKeyDown = (e: React.KeyboardEvent) => {
    const t = e.target as HTMLElement;
    if (t.closest("input, textarea, select, [role=dialog]")) return;
    const map: Record<string, () => void> = {
      ArrowRight: () => elegir({ eq: ciclarEq(sel.eq, 1) }, "teclado"),
      ArrowLeft: () => elegir({ eq: ciclarEq(sel.eq, -1) }, "teclado"),
      ArrowDown: () => elegir({ color: ciclarColor(sel.color, 1) }, "teclado"),
      ArrowUp: () => elegir({ color: ciclarColor(sel.color, -1) }, "teclado"),
    };
    const fn = map[e.key];
    if (!fn) return;
    e.preventDefault();
    fn();
    // El foco acompaña a la opción elegida (patrón radiogroup).
    requestAnimationFrame(() => {
      const group = e.key === "ArrowLeft" || e.key === "ArrowRight" ? "eq" : "color";
      if (t.closest(`[data-group=${group}]`)) section.current?.querySelector<HTMLElement>(`[data-group=${group}] [aria-checked=true]`)?.focus();
    });
  };

  // Deslizar sobre el camper cambia de nivel.
  const swipe = useRef<{ x: number; y: number; t: number } | null>(null);
  const onPointerDown = (e: React.PointerEvent) => {
    swipe.current = { x: e.clientX, y: e.clientY, t: performance.now() };
  };
  const onPointerUp = (e: React.PointerEvent) => {
    const s = swipe.current;
    swipe.current = null;
    if (!s) return;
    const dx = e.clientX - s.x;
    const dy = e.clientY - s.y;
    if (Math.abs(dx) > 42 && Math.abs(dx) > Math.abs(dy) * 1.4 && performance.now() - s.t < 700) {
      elegir({ eq: ciclarEq(sel.eq, dx < 0 ? 1 : -1) }, "swipe");
    }
  };

  const tildar = (o: ItemEquipamiento) => {
    const on = !sel.opcionales.includes(o.nombre);
    alternarOpcional(o.nombre);
    blip("select");
    haptic();
    track("toggle_opcional", { equipamiento: sel.eq, opcional: o.nombre, tildado: on });
  };

  const quieroAsi = () => {
    blip("confirm");
    track("click_quiero_asi", { equipamiento: sel.eq, color: sel.color });
    setSheet(false);
    irA("cotizar");
  };

  const compartir = async () => {
    const url = linkCompartir(sel);
    track("share_config", { equipamiento: sel.eq, color: sel.color });
    const text = `Mirá mi P70: ${nombreEq(sel.eq)} en ${nombreColor(sel.color)}`;
    try {
      if (navigator.share && matchMedia("(pointer: coarse)").matches) {
        await navigator.share({ title: "Mi P70 · andycampers", text, url });
        return;
      }
      await navigator.clipboard.writeText(url);
      setToast("Link copiado. Pegalo donde quieras.");
    } catch {
      setToast(url);
    }
    setTimeout(() => setToast(null), 3200);
  };

  const toggleSound = () => {
    const on = !sound;
    setSound(on);
    setSoundState(on);
  };

  const prime = (e: number, c: string) => stage.current?.prime(e, c);

  return (
    <section
      ref={section}
      id="armalo"
      aria-labelledby="armalo-title"
      onKeyDown={onKeyDown}
      className="relative isolate flex flex-col overflow-hidden bg-estudio pb-6 text-ink lg:h-[calc(100svh-var(--bar-h))] lg:min-h-[700px] lg:pb-0"
    >
      {/* Piso del estudio: grilla en perspectiva, como el de los renders de los flyers */}
      <div aria-hidden className="pointer-events-none absolute inset-x-[-30%] top-[54%] bottom-[-40%] -z-10 garage-floor" />

      {/* Encabezado: el bloque de los flyers y, chico, cuántos niveles hay (en mobile, el nivel y su precio) */}
      <div className="pointer-events-none relative z-10 flex items-start justify-between gap-3 pt-6 pr-2 pl-4 sm:pl-6 lg:pt-8 lg:pr-8 lg:pl-10">
        <div>
          {/* Como en los Reels, con mayúscula solo la E, con la letra Strong de las historias (audio de Andrés del 02/12).
              Misma medida que "En acción" y "Queremos saber de vos", y que el logo ANDYCAMPERS (Nico, 07/12; ver titulo-strong en globals.css) */}
          {/* La banda verde un poquito más alta (Andrés, video del 11/12): más relleno arriba y abajo que el de .slab */}
          <h2 id="armalo-title" className="slab font-display-x titulo-strong" style={{ paddingTop: "0.4em", paddingBottom: "0.33em" }}>
            <TextoStrong texto="Elegí tu P70" />
          </h2>
          <p className="titulo-cond mt-2 hidden text-[1.3rem] text-stone lg:block">({equipamientos.length} niveles de equipamiento)</p>
          {/* Mobile: el nivel y su precio arriba, cerca del camper (pedido de Andrés: que se vea siempre) */}
          <p key={eq.n} className="fade-up mt-3 flex flex-col items-start gap-1 lg:hidden" aria-live="polite">
            <span className="font-cond text-[1.3rem] leading-none font-semibold text-forest uppercase">
              <Version eq={eq} chico />
            </span>
            {isPending(eq.precio) ? (
              <Missing label={eq.precio} compact short="precio" />
            ) : (
              <span className="tabular font-cond text-[1.35rem] leading-none font-light">{precioFlyer(eq.precio)}</span>
            )}
          </p>
        </div>
        <div className="pointer-events-auto flex items-center">
          <button
            type="button"
            onClick={toggleSound}
            aria-pressed={sound}
            aria-label={sound ? "Apagar sonidos" : "Activar sonidos"}
            className="grid size-11 place-items-center text-stone transition-colors hover:text-ink"
          >
            {sound ? <IconSound className="size-5" /> : <IconSoundOff className="size-5" />}
          </button>
          <button type="button" onClick={compartir} aria-label="Compartir mi P70" className="grid size-11 place-items-center text-stone transition-colors hover:text-ink lg:hidden">
            <IconShare className="size-5" />
          </button>
        </div>
      </div>

      <div className="relative flex min-h-0 flex-1 flex-col lg:grid lg:grid-cols-[minmax(270px,350px)_1fr] lg:gap-10 lg:px-10 lg:pb-7">
        {/* Detalle del nivel (desktop). 350 px de ancho: así "(☐ cliqueá para sumarlo)" entra al lado de "Agregá más opcionales" (23/12) */}
        {/* El nombre y el precio quedan fijos arriba: al tildar opcionales más abajo, el precio se ve cambiar */}
        <aside className="relative z-10 hidden min-h-0 flex-col justify-center lg:flex" aria-label="Detalle del nivel">
          <Cabecera eq={eq} extras={extras} total={total} />
          <div className="mt-5 min-h-0 overflow-y-auto pr-2">
            <Lista eq={eq} elegidos={sel.opcionales} onTildar={tildar} />
          </div>
          <Ctas onQuiero={quieroAsi} onShare={compartir} />
        </aside>

        {/* El camper, y pegados abajo los niveles y los colores */}
        <div className="flex min-h-0 flex-1 flex-col">
          {/* Celu: el camper más cerca del precio (Nico, 07/12). Este margen sube todo (camper, disco y botones);
              después cada nivel sube lo suyo hasta quedar a 10 px del precio (videoSelector.espacioCelu, en Stage).
              Hasta 506 px el camper crece con el ancho (83vw); de ahí en más queda fijo (420 px). */}
          <div
            className="stage mt-[max(calc(1px_-_13.3vw),-65px)] h-[83vw] max-h-[420px] shrink-0 touch-pan-y select-none lg:mt-0 lg:h-auto lg:max-h-none lg:min-h-0 lg:flex-1"
            style={{ "--piso": videoSelector.pisoY, "--base": videoSelector.pedestal.frente + 0.04 } as React.CSSProperties}
            onPointerDown={onPointerDown}
            onPointerUp={onPointerUp}
            onPointerCancel={() => (swipe.current = null)}
          >
            <Stage ref={stage} eq={sel.eq} color={sel.color} scanKey={scanKey} label={`${nombreEq(sel.eq)}, ${nombreColor(sel.color)}`} />
          </div>

          <Niveles active={sel.eq} onPick={(n) => elegir({ eq: n })} onPrime={(n) => prime(n, sel.color)} />
          <Colores active={sel.color} onPick={(c) => elegir({ color: c })} onPrime={(c) => prime(sel.eq, c)} />
          {/* Mobile: el detalle del nivel también a mano dentro de la sección (Andrés, 16/11) */}
          <button
            type="button"
            onClick={() => setSheet(true)}
            aria-haspopup="dialog"
            className="group corte-ini mx-4 mt-4 flex min-h-12 bg-forest p-[2px] active:scale-[0.98] sm:mx-6 lg:hidden"
          >
            {/* Con lo que el nivel no trae, el mismo botón abre también los opcionales (Andrés, 16/12).
                En dos renglones: "Ver qué incluye P70 versión Terra" arriba y "y sumar opcionales" abajo (Nico, 24/12). Para que
                el de arriba entre entero: debajo de 375 px un poco menos de margen, y debajo de 360 la letra un poco más chica.
                Si en algún celu igual no entrara, pasa a tres renglones (no se corta). */}
            <span className="corte-ini inline-flex w-full items-center justify-center gap-2 bg-white/90 px-4 py-1.5 text-center leading-tight font-semibold text-forest transition-colors group-hover:bg-white max-[375px]:px-3 max-[360px]:text-[4.2vw]">
              <span>
                <span className="block">
                  Ver qué incluye{" "}
                  <span className="uppercase">
                    <Version eq={eq} conP70 />
                  </span>
                </span>
                {eq.n < equipamientos.length && <span className="block">y sumar opcionales</span>}
              </span>
              <IconChevron className="size-4 shrink-0 rotate-180" />
            </span>
          </button>
        </div>
      </div>

      {/* Barra fija inferior (mobile): el nivel, su precio y el CTA. Va en el body: dentro de la sección
          (que es "isolate") la tapaba la sección siguiente al ir bajando. */}
      {montado &&
        createPortal(
          <div
            className={`fixed inset-x-0 bottom-0 z-40 border-t border-ink/10 bg-white px-4 pt-2.5 pb-[calc(0.65rem+env(safe-area-inset-bottom))] shadow-[0_-10px_30px_-18px_rgb(22_24_27/0.5)] transition-transform duration-500 ease-[var(--ease-out-expo)] sm:px-6 lg:hidden ${
              barVisible ? "translate-y-0" : "pointer-events-none translate-y-full"
            }`}
            aria-hidden={!barVisible}
          >
            <Resumen eq={eq} extras={extras} total={total} />
            {/* "Qué incluye" como botón a la vista, al lado del CTA (Andrés, 16/11) */}
            <div className="mt-2 grid grid-cols-2 gap-2">
              <button
                type="button"
                onClick={() => setSheet(true)}
                tabIndex={barVisible ? 0 : -1}
                aria-haspopup="dialog"
                className="group corte-ini flex min-h-12 bg-forest p-[2px] active:scale-[0.98]"
              >
                {/* Borde verde con el corte en diagonal (20/11): punta izquierda recta y la diagonal solo a la derecha (25/11).
                    El clip-path no deja ver un border común. */}
                <span className="corte-ini inline-flex w-full items-center justify-center gap-1.5 bg-white px-3 font-semibold text-forest transition-colors group-hover:bg-[#eef2f1]">
                  Ver qué incluye <IconChevron className="size-4 rotate-180" />
                </span>
              </button>
              <button
                type="button"
                onClick={quieroAsi}
                tabIndex={barVisible ? 0 : -1}
                className="corte-fin -ml-[var(--sk)] inline-flex min-h-12 items-center justify-center bg-forest px-3 font-semibold text-white transition-colors hover:bg-forest-deep active:scale-[0.98]"
              >
                {/* Con la diagonal a la izquierda, paralela a la de "Ver qué incluye" (25/11) */}
                Lo quiero así
              </button>
            </div>
          </div>,
          document.body,
        )}

      {sheet &&
        createPortal(
          <Sheet
            eq={eq}
            extras={extras}
            total={total}
            elegidos={sel.opcionales}
            onTildar={tildar}
            onClose={() => setSheet(false)}
            onQuiero={quieroAsi}
            onShare={compartir}
          />,
          document.body,
        )}

      {toast && (
        <p role="status" className="fixed top-[calc(var(--bar-h)+1rem)] left-1/2 z-[60] max-w-[92vw] -translate-x-1/2 truncate bg-ink px-4 py-3 text-sm font-semibold text-bone shadow-[0_8px_24px_-12px_rgb(0_0_0/0.6)]">
          {toast}
        </p>
      )}
    </section>
  );
}

/* ───────────────────────── Niveles (pegados al camper) ───────────────────────── */

function Niveles({ active, onPick, onPrime }: { active: number; onPick: (n: number) => void; onPrime: (n: number) => void }) {
  return (
    <div className="relative z-10 mx-auto w-full max-w-[36rem] px-5 pt-1 sm:px-6 lg:px-3">
      {/* "Versiones" arriba de los botones (audio de Andrés del 23/12), sin la línea de "Elegí tu color" (Nico, 24/12). Va
          arriba y no al costado: en la compu de 1024 no hay lugar a la izquierda, y así los botones siguen centrados con el camper. */}
      <span id="nivel-label" className="mb-1.5 inline-block font-cond text-[0.95rem] font-semibold whitespace-nowrap uppercase">
        Versiones
      </span>
      <div
        role="radiogroup"
        aria-labelledby="nivel-label"
        data-group="eq"
        className="grid gap-2"
        style={{ gridTemplateColumns: `repeat(${equipamientos.length}, minmax(0, 1fr))` }}
      >
      {equipamientos.map((e) => {
        const on = e.n === active;
        return (
          <button
            key={e.n}
            type="button"
            role="radio"
            aria-checked={on}
            tabIndex={on ? 0 : -1}
            onClick={() => onPick(e.n)}
            onPointerEnter={(ev) => ev.pointerType === "mouse" && onPrime(e.n)}
            onPointerDown={() => onPrime(e.n)}
            onFocus={() => onPrime(e.n)}
            className={`min-h-12 -skew-x-12 transition-[background-color,color,box-shadow] duration-200 lg:min-h-[3.25rem] ${
              on ? "bg-forest text-white shadow-[0_8px_18px_-10px_rgb(31_63_59/0.9)]" : "bg-white/85 text-ink ring-1 ring-ink/12 hover:ring-forest"
            }`}
          >
            <span className="block skew-x-12 font-cond text-[1.02rem] font-semibold uppercase [font-kerning:normal] lg:text-[1.15rem]">{nombre(e)}</span>
          </button>
        );
      })}
      </div>
    </div>
  );
}

/* ───────────────────────── Detalle del nivel y configurador ───────────────────────── */

const opcionalesTxt = (n: number) => `${n} ${n === 1 ? "opcional" : "opcionales"}`;
/** Renglones blancos y grises, como los folletos y las preguntas frecuentes (Andrés). */
const renglon = (i: number) => (i % 2 ? "bg-[#d9d9d9]" : "bg-white");

/**
 * El nombre y el precio. Con opcionales tildados, el precio es el total y abajo dice de dónde sale.
 * `soloNivel` (hoja del celu): el precio del nivel y nada más; el total va abajo, fijo. Así, al tildar el primero, la
 * lista no baja un renglón (en el iPhone eso dejaba la fila tocada mal pintada, Nico 17/12).
 */
function Cabecera({ eq, extras, total, soloNivel = false }: { eq: Equipamiento; extras: ItemEquipamiento[]; total: number | null; soloNivel?: boolean }) {
  return (
    <div key={eq.n} className="fade-up">
      {/* "versión Terra" sin el P70, con "versión" más chico y fino (Nico, 24/12). Entra en un renglón en los 350 px de la
          compu y en la hoja del celu */}
      <p className="font-cond text-[min(2.3rem,9.6vw)] leading-none font-semibold whitespace-nowrap text-forest uppercase">
        <Version eq={eq} chico />
      </p>
      <div className="mt-2">
        {isPending(eq.precio) ? (
          <Missing label={eq.precio} compact short="precio" />
        ) : (
          <>
            <p className="tabular font-cond text-[1.65rem] leading-none font-light">{precioFlyer(soloNivel ? eq.precio : (total ?? eq.precio))}</p>
            {!soloNivel && extras.length > 0 && (
              <p className="tabular mt-1 text-[0.9rem] text-stone">
                {titulo(eq)} {precioFlyer(eq.precio)} + {opcionalesTxt(extras.length)}
              </p>
            )}
          </>
        )}
      </div>
      {/* La descripción de una línea no va a haber (Nico, 23/12): el renglón sale solo si algún día se carga */}
      {eq.descripcion && (
        <div className="mt-5 text-ink/80">
          <p>{eq.descripcion}</p>
        </div>
      )}
    </div>
  );
}

/**
 * El "cuadro combinado" de Andrés: arriba lo de serie en los tres modelos (con el puntito y sin título, Nico 23/12), después
 * todo lo que trae el nivel elegido, junto y sin nombrar a los otros (audios del 20/12: "si elijo Big Mac, no me digas hamburguesa clásica + pepino"), y
 * al final los opcionales, sueltos, sin los títulos Terra y Cima. Lo que trae lleva el tilde verde; lo que no, un
 * cuadradito para tildarlo y su precio. Así no se puede tildar algo que ya viene. Nico, 23/12: sin "(✓ viene de fábrica)"
 * al lado de "Incluye…", sin el nombre del modelo otra vez arriba de lo que trae (ya está arriba, en grande), "Agregá más
 * opcionales" y una foto chica en cada opcional que la tenga.
 */
function Lista({ eq, elegidos, onTildar }: { eq: Equipamiento; elegidos: string[]; onTildar: (o: ItemEquipamiento) => void }) {
  const trae = incluidos(eq.n);
  const opcionales = itemsEquipamiento.filter((o) => o.desde > eq.n);
  return (
    <div key={eq.n} className="fade-up">
      <p className="font-cond text-[1.15rem] font-semibold text-forest uppercase lg:text-[1.1rem]">
        Incluye {equipamientoDeSerie.length + trae.length} equipamientos
      </p>
      {/* Nico, 23/12: lo de serie vuelve arriba, sin el título "Equipamiento incluido de serie…" (solo había que sacar
          el título), con el puntito; después lo que trae el modelo, con el tilde. Todo en la misma lista. */}
      <ul className="mt-2 border-t-2 border-forest" aria-label={`Lo que trae ${nombre(eq)}`}>
        {equipamientoDeSerie.map((n, i) => (
          <Incluido key={n} nombre={n} i={i} serie />
        ))}
        {trae.map((o, i) => (
          <Incluido key={o.nombre} nombre={o.nombre} detalle={o.detalle} i={equipamientoDeSerie.length + i} />
        ))}
      </ul>
      {opcionales.length > 0 && (
        <section className="mt-7" aria-label="Opcionales">
          <h3 className="border-b-2 border-forest pb-1 font-cond text-[1.15rem] font-semibold text-forest uppercase lg:text-[1.1rem]">
            Agregá más opcionales{" "}
            <span className="inline-flex items-center font-cond text-[0.9rem] font-normal whitespace-nowrap text-stone normal-case lg:text-[0.85rem]">
              (<span aria-hidden className="mr-1.5 ml-[3px] size-3.5 bg-white ring-[1.5px] ring-ink/45" />cliqueá para sumarlo)
            </span>
          </h3>
          <ul>
            {opcionales.map((o, i) => {
              const on = elegidos.includes(o.nombre);
              return (
                <li key={o.nombre} className={on ? "bg-[#d5e3df] shadow-[inset_3px_0_0_var(--color-forest)]" : renglon(i)}>
                  <button
                    type="button"
                    role="checkbox"
                    aria-checked={on}
                    onClick={() => onTildar(o)}
                    className="flex w-full items-start gap-2.5 px-2.5 py-1.5 text-left transition-colors hover:bg-forest/10"
                  >
                    <span aria-hidden className={`mt-0.5 grid size-[1.1rem] shrink-0 place-items-center ${on ? "bg-forest text-white" : "bg-white ring-[1.5px] ring-ink/45"}`}>
                      {on && <IconCheck className="size-3.5" />}
                    </span>
                    {/* Foto chica de cada opcional (Nico, 23/12), con medida fija: al cargar no corre la lista */}
                    {o.foto && (
                      // eslint-disable-next-line @next/next/no-img-element
                      <img
                        src={`${MEDIA_BASE}/p70/opcionales/${o.foto}.webp`}
                        alt=""
                        width={160}
                        height={160}
                        loading="lazy"
                        decoding="async"
                        className="size-[3.25rem] shrink-0 object-cover ring-1 ring-ink/10"
                      />
                    )}
                    <span className={`flex-1 text-[0.95rem] leading-snug ${on ? "font-semibold" : ""}`}>
                      {o.nombre}
                      {o.detalle && <span className="block text-[0.82rem] font-normal text-stone">{o.detalle}</span>}
                    </span>
                    <span className="tabular shrink-0 font-cond text-[0.98rem] font-semibold text-forest">+U$D&nbsp;{usd.format(o.precio)}</span>
                  </button>
                </li>
              );
            })}
          </ul>
        </section>
      )}
      {eq.stats && equipamientos.every((e) => e.stats) && <Stats stats={eq.stats} />}
    </div>
  );
}

/** Lo que trae el modelo lleva el tilde; lo de serie, el puntito (Nico, 23/12). */
function Incluido({ nombre, detalle, i, serie = false }: { nombre: string; detalle?: string; i: number; serie?: boolean }) {
  return (
    <li className={`flex items-start gap-2.5 px-2.5 py-1.5 ${renglon(i)}`}>
      {serie ? (
        <span aria-hidden className="mt-0.5 grid size-[1.1rem] shrink-0 place-items-center">
          <span className="size-2 rounded-full bg-forest" />
        </span>
      ) : (
        <IconCheck className="mt-0.5 size-[1.1rem] shrink-0 text-forest" />
      )}
      <span className="text-[0.95rem] leading-snug">
        {nombre}
        {detalle && <span className="block text-[0.82rem] text-stone">{detalle}</span>}
      </span>
    </li>
  );
}

/** "P70 versión Rumbo   U$D 27.453.-" y abajo "+ 2 opcionales": va en la barra de abajo del celu y en la hoja. */
function Resumen({ eq, extras, total }: { eq: Equipamiento; extras: ItemEquipamiento[]; total: number | null }) {
  return (
    // Dos renglones (Nico, 24/12, opción A): con "P70 versión…" ya no entraban los opcionales y el precio en uno solo
    // (en 320 px se cortaba el precio). El de abajo está siempre, aunque no haya opcionales: si apareciera al tildar el
    // primero, la barra de la hoja cambiaría de alto (en el iPhone eso dejaba la fila mal pintada, 17/12).
    <p className="grid grid-cols-[minmax(0,1fr)_auto] items-baseline gap-x-3 gap-y-0.5 whitespace-nowrap">
      <span className="font-cond text-[min(1.25rem,5.3vw)] leading-none font-semibold uppercase">
        <Version eq={eq} conP70 />
      </span>
      {isPending(eq.precio) ? (
        <Missing label={eq.precio} compact short="precio" />
      ) : (
        <span className={`tabular font-cond text-[min(1.25rem,5.3vw)] leading-none ${extras.length ? "font-semibold" : "font-light"}`}>{precioFlyer(total ?? eq.precio)}</span>
      )}
      <span className="col-span-2 block h-[1em] text-[0.82rem] leading-none text-stone">{extras.length > 0 && `+ ${opcionalesTxt(extras.length)}`}</span>
    </p>
  );
}

function Stats({ stats }: { stats: NonNullable<Equipamiento["stats"]> }) {
  const rows = [
    ["Autonomía", stats.autonomia],
    ["Confort", stats.confort],
    ["Off-road", stats.offroad],
  ] as const;
  return (
    <dl className="mt-6 space-y-3">
      {rows.map(([k, v]) => (
        <div key={k}>
          <div className="flex justify-between font-cond text-sm font-semibold uppercase">
            <dt>{k}</dt>
            <dd className="tabular">{v}</dd>
          </div>
          <div className="mt-1 h-1.5 bg-ink/10">
            <div className="h-full origin-left bg-forest transition-transform duration-700 ease-[var(--ease-out-expo)]" style={{ transform: `scaleX(${v / 100})` }} />
          </div>
        </div>
      ))}
    </dl>
  );
}

function Ctas({ onQuiero, onShare }: { onQuiero: () => void; onShare: () => void }) {
  return (
    <div className="mt-7 flex flex-col items-start gap-1">
      <button
        type="button"
        onClick={onQuiero}
        className="inline-flex min-h-14 w-full items-center justify-center bg-forest px-6 text-lg font-semibold text-white transition-colors hover:bg-forest-deep"
      >
        Lo quiero así
      </button>
      <button type="button" onClick={onShare} className="inline-flex min-h-11 items-center gap-2.5 px-1 font-semibold text-ink/75 transition-colors hover:text-ink">
        <IconShare className="size-5" /> <span><ConP70 texto="Compartir mi P70" /></span>
      </button>
    </div>
  );
}

/* ───────────────────────── Colores ───────────────────────── */

function Colores({ active, onPick, onPrime }: { active: string; onPick: (id: string) => void; onPrime: (id: string) => void }) {
  return (
    // Tres columnas: las muestras quedan centradas justo debajo de los niveles, tenga lo que tenga a los costados.
    // En el celu las muestras se reparten todo el ancho de Rumbo, Terra y Cima (pedido de Andrés, 13/11).
    <div className="relative z-10 grid grid-cols-[1fr_auto_1fr] items-center gap-x-3 px-5 pt-3 pb-4 sm:gap-x-5 sm:px-6 lg:pt-4 lg:pb-0">
      <span className="pestana hidden justify-self-end font-cond text-[0.95rem] font-semibold uppercase sm:inline-block" id="color-label">
        Elegí tu color
      </span>
      {/* Más juntos y con el nombre siempre debajo de cada color (Andrés, 20/11) */}
      <div role="radiogroup" aria-labelledby="color-label" data-group="color" className="col-span-3 flex items-start justify-center sm:col-span-1 sm:col-start-2">
        {colores.map((c, i) => {
          const on = c.id === active;
          const nombre = isPending(c.nombre) ? `Color ${pad(i + 1)}` : c.nombre;
          return (
            <button
              key={c.id}
              type="button"
              role="radio"
              aria-checked={on}
              tabIndex={on ? 0 : -1}
              onClick={() => onPick(c.id)}
              onPointerEnter={(ev) => ev.pointerType === "mouse" && onPrime(c.id)}
              onPointerDown={() => onPrime(c.id)}
              onFocus={() => onPrime(c.id)}
              aria-label={`Color ${pad(i + 1)}: ${nombre}`}
              className="group flex w-[3.9rem] flex-col items-center sm:w-[3.6rem]"
            >
              <span className={`relative grid size-11 place-items-center rounded-full transition-transform duration-300 ease-[var(--ease-out-expo)] ${on ? "scale-100" : "scale-[0.78] group-hover:scale-[0.86]"}`}>
                <span aria-hidden className={`absolute inset-0 rounded-full ring-2 transition-colors ${on ? "ring-forest" : "ring-transparent"}`} />
                <span aria-hidden className="size-[74%] rounded-full shadow-[inset_0_-5px_9px_rgb(0_0_0/0.28),inset_0_3px_6px_rgb(255_255_255/0.3),0_2px_6px_-2px_rgb(0_0_0/0.35)]" style={{ background: hexColor(c) }} />
              </span>
              <span aria-hidden className={`mt-0.5 font-cond text-[0.68rem] leading-[1.05] uppercase transition-colors ${on ? "font-semibold text-ink" : "text-ink/60 group-hover:text-ink/85"}`}>
                {nombre}
              </span>
            </button>
          );
        })}
      </div>
      {/* Sin el cartel rojo de los códigos (Andrés, 27/11): los colores quedan con su tono provisorio */}
    </div>
  );
}

/* ───────────────────────── Hoja inferior (mobile) ───────────────────────── */

function Sheet({
  eq,
  extras,
  total,
  elegidos,
  onTildar,
  onClose,
  onQuiero,
  onShare,
}: {
  eq: Equipamiento;
  extras: ItemEquipamiento[];
  total: number | null;
  elegidos: string[];
  onTildar: (o: ItemEquipamiento) => void;
  onClose: () => void;
  onQuiero: () => void;
  onShare: () => void;
}) {
  const ref = useRef<HTMLDivElement>(null);
  const [open, setOpen] = useState(false);
  useEffect(() => {
    requestAnimationFrame(() => setOpen(true));
    const prev = document.activeElement as HTMLElement | null;
    ref.current?.focus();
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && close();
    window.addEventListener("keydown", onKey);
    return () => {
      window.removeEventListener("keydown", onKey);
      prev?.focus?.();
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);
  const close = () => {
    setOpen(false);
    setTimeout(onClose, 300);
  };
  return (
    <div className="fixed inset-0 z-[70] lg:hidden">
      <button type="button" aria-label="Cerrar" tabIndex={-1} onClick={close} className={`absolute inset-0 bg-ink/50 transition-opacity duration-300 ${open ? "opacity-100" : "opacity-0"}`} />
      {/* La lista se desliza y abajo queda fijo el total con "Lo quiero así": al tildar se ve cambiar el precio */}
      <div
        ref={ref}
        role="dialog"
        aria-modal="true"
        aria-label={`Qué incluye ${nombre(eq)}`}
        tabIndex={-1}
        className={`absolute inset-x-0 bottom-0 flex max-h-[85svh] flex-col bg-paper text-ink transition-transform duration-300 ease-[var(--ease-out-expo)] outline-none ${
          open ? "translate-y-0" : "translate-y-full"
        }`}
      >
        {/* La manija y la cruz quedan fijas arriba: si no, la cruz tapaba la lista al deslizarla */}
        <div className="relative h-8 shrink-0">
          <div className="mx-auto mt-3 h-1 w-10 rounded-full bg-ink/15" aria-hidden />
          <button type="button" onClick={close} aria-label="Cerrar" className="absolute top-0.5 right-2 grid size-11 place-items-center text-stone hover:text-ink">
            <IconClose className="size-5" />
          </button>
        </div>
        <div className="min-h-0 overflow-y-auto px-5 pb-5 sm:px-6">
          <Cabecera eq={eq} extras={extras} total={total} soloNivel />
          <div className="mt-5">
            <Lista eq={eq} elegidos={elegidos} onTildar={onTildar} />
          </div>
          <button type="button" onClick={onShare} className="mt-4 inline-flex min-h-11 items-center gap-2.5 px-1 font-semibold text-ink/75 transition-colors hover:text-ink">
            <IconShare className="size-5" /> <span><ConP70 texto="Compartir mi P70" /></span>
          </button>
        </div>
        {/* La barra no cambia de alto al tildar: si cambiara, la lista se achicaría de golpe y en el iPhone la fila tocada
            quedaba pintada a medias (17/12) */}
        <div className="relative shrink-0 border-t border-ink/10 bg-white px-5 pt-2.5 pb-[calc(0.65rem+env(safe-area-inset-bottom))] shadow-[0_-10px_30px_-18px_rgb(22_24_27/0.5)] sm:px-6">
          <Resumen eq={eq} extras={extras} total={total} />
          <button
            type="button"
            onClick={onQuiero}
            className="corte-fin mt-2 inline-flex min-h-12 w-full items-center justify-center bg-forest px-3 font-semibold text-white transition-colors hover:bg-forest-deep active:scale-[0.98]"
          >
            Lo quiero así
          </button>
        </div>
      </div>
    </div>
  );
}
