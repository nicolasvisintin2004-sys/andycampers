import type { Metadata } from "next";
import { equipamientoDeSerie, equipamientos, incluidos, nombreEq, nuevosEn } from "@/config/p70";
import { site } from "@/config/site";
import { IconCheck } from "@/components/ui/Icons";
import { FlyerFooter, FlyerHeaderMarca } from "@/components/descargas/Flyer";

export const metadata: Metadata = { title: "Comparación de modelos P70" };

/**
 * Cuadro de comparación entre modelos, en imagen (Andrés, 15/12): arriba los tres niveles, a la izquierda cada
 * equipamiento y un tilde en los que lo traen. Va en 4 partes: el equipamiento base y lo de Rumbo (los tres),
 * lo que suma Terra (Terra y Cima) y lo que suma Cima (solo Cima). Renglones blancos y grises como los folletos.
 * Todavía no se publica: la imagen sale de entregas/15-12/comparacion y Andrés dice dónde va.
 */
const renglon = (i: number) => (i % 2 ? "bg-[#d9d9d9]" : "bg-white");
const columnas = "grid grid-cols-[minmax(0,1fr)_repeat(3,4.25rem)]";

const partes = [
  { titulo: "Equipamiento base", items: equipamientoDeSerie, desde: 1 },
  { titulo: `Lo que trae ${nombreEq(1)}`, items: incluidos(1).map((o) => o.nombre), desde: 1 },
  { titulo: `Lo que suma ${nombreEq(2)}`, items: nuevosEn(2).map((o) => o.nombre), desde: 2 },
  { titulo: `Lo que suma ${nombreEq(3)}`, items: nuevosEn(3).map((o) => o.nombre), desde: 3 },
];

export default function Comparacion() {
  return (
    <main data-pieza className="mx-auto flex w-[540px] flex-col bg-durazno text-ink">
      <div className="pt-8">
        <FlyerHeaderMarca />
      </div>

      <h1 className="titulo-cond px-8 pt-6 text-[2.4rem] leading-none text-forest uppercase">Comparación de modelos</h1>

      <div className="px-8 pt-4">
        {partes.map((p, j) => (
          <section key={p.titulo} className="pt-4 first:pt-1">
            {/* Los tres modelos en el mismo renglón que "Equipamiento base" (Nico, 15/12) */}
            <div className={`${columnas} items-end pb-1.5`}>
              <h2 className="titulo-cond text-[1.45rem] leading-none text-forest uppercase">{p.titulo}</h2>
              {j === 0 &&
                equipamientos.map((e) => (
                  <span key={e.n} className="text-center font-cond text-[1.3rem] leading-none font-semibold text-forest uppercase">
                    {nombreEq(e.n)}
                  </span>
                ))}
            </div>
            <ul>
              {p.items.map((it, i) => (
                <li key={it} className={`${columnas} items-center ${renglon(i)}`}>
                  <span className="px-3 py-1.5 text-[1.05rem] leading-snug text-ink/85">{it}</span>
                  {equipamientos.map((e) => (
                    <span key={e.n} className="grid place-items-center self-stretch">
                      {e.n >= p.desde && <IconCheck className="size-6 text-forest" />}
                    </span>
                  ))}
                </li>
              ))}
            </ul>
          </section>
        ))}
      </div>

      <p className="flex items-center gap-2.5 px-8 pt-6 pb-5 font-cond text-[1.4rem] font-semibold text-forest uppercase">
        <span aria-hidden className="text-[1.8rem] leading-none">↘</span> Pedí tu cotización en {site.dominio}
      </p>
      <FlyerFooter />
    </main>
  );
}
