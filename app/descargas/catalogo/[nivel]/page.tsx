import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { equipamientoDeSerie, equipamientos, incluidos, inicial, nombreEq, nuevosEn, posterUrl, slugEq } from "@/config/p70";
import { site } from "@/config/site";
import { isPending } from "@/lib/pending";
import { Missing } from "@/components/ui/Missing";
import { FlyerFooter, FlyerHeaderMarca } from "@/components/descargas/Flyer";

const usd = new Intl.NumberFormat("es-AR", { maximumFractionDigits: 0 });
/** Renglón blanco o gris, el mismo par de colores del PDF de preguntas (empieza en blanco). */
const renglon = (i: number) => `px-3 py-1.5 ${i % 2 ? "bg-[#d9d9d9]" : "bg-white"}`;

export function generateStaticParams() {
  return equipamientos.map((e) => ({ nivel: slugEq(e.n) }));
}

export async function generateMetadata({ params }: { params: Promise<{ nivel: string }> }): Promise<Metadata> {
  const { nivel } = await params;
  const e = equipamientos.find((x) => slugEq(x.n) === nivel);
  return { title: e ? `Catálogo P70 ${nombreEq(e.n)}` : "Catálogo P70" };
}

/**
 * Una pieza del catálogo por nivel, vertical (540×960, se exporta a 1080×1920)
 * para guardarla en el celular, con la gráfica de los flyers.
 * La saca en JPG scripts/descargas.mjs → /descargas/andycampers-p70-{nivel}.jpg.
 */
export default async function CatalogoNivel({ params }: { params: Promise<{ nivel: string }> }) {
  const { nivel } = await params;
  const e = equipamientos.find((x) => slugEq(x.n) === nivel);
  if (!e) notFound();
  const anterior = equipamientos.find((x) => x.n === e.n - 1);

  return (
    <main data-pieza className="mx-auto flex min-h-[960px] w-[540px] flex-col bg-durazno text-ink">
      <div className="pt-8">
        <FlyerHeaderMarca />
      </div>

      <div className="px-8 pt-6">
        {/* El precio al lado del modelo, sin "(nivel x de 3, acero 100%)" (Andrés, 20/11) */}
        {/* Letras más grandes para que se lean en el celu (Nico, 14/12): los títulos ~10% y el resto ~30% */}
        <h1 className="flex flex-wrap items-baseline gap-x-5 gap-y-1">
          <span className="font-cond text-[3.4rem] leading-none font-semibold text-forest uppercase">{nombreEq(e.n)}</span>
          {isPending(e.precio) ? (
            <Missing label={e.precio} />
          ) : (
            <span className="tabular font-cond text-[2.6rem] leading-none font-light">U$D {usd.format(e.precio)}.-</span>
          )}
        </h1>
        {e.gama && <p className="titulo-cond mt-2 text-[1.7rem] text-forest">{e.gama}</p>}
      </div>

      {/* El render del nivel, en el corte en diagonal de las fotos de los flyers */}
      <div className="mt-5 ml-8 aspect-[16/9] overflow-hidden bg-estudio [clip-path:polygon(8%_0,100%_0,100%_100%,0_100%)]">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src={posterUrl(e.n, inicial.color)} alt="" className="h-full w-full origin-[50%_62%] scale-[1.4] object-cover" />
      </div>

      {/* La descripción de una línea todavía no llegó: el renglón no sale en el catálogo hasta que esté (sin cartel rojo, pedido de Nico del 30/11) */}
      {!isPending(e.descripcion) && (
        <div className="px-8 pt-5">
          <div className="text-[1.35rem] text-ink/85">
            <p>{e.descripcion}</p>
          </div>
        </div>
      )}

      <div className="px-8 pt-5">
        <p className="font-cond text-[1.5rem] font-semibold text-forest uppercase">
          Incluye {incluidos(e.n).length} equipamientos
          {anterior && (
            <span className="font-normal normal-case text-ink/70">
              {" "}
              {/* Solo el nivel anterior y cuántos suma: "Rumbo + 8" (Nico, 14/12) */}
              · {nombreEq(anterior.n)} <span className="font-semibold text-forest">+&nbsp;{nuevosEn(e.n).length}</span>
            </span>
          )}
        </p>
        {/* Uno abajo del otro, en renglones blancos y grises como las cajas del PDF de preguntas (Andrés, 14/12) */}
        <ul className="mt-1.5 text-[1.12rem] leading-snug">
          {incluidos(e.n).map((o, i) =>
            anterior && o.desde === e.n ? (
              <li key={o.nombre} className={`${renglon(i)} font-semibold text-forest`}>
                + {o.nombre}
              </li>
            ) : (
              <li key={o.nombre} className={`${renglon(i)} ${anterior ? "text-ink/70" : "font-semibold"}`}>
                {o.nombre}
              </li>
            ),
          )}
        </ul>
      </div>

      <div className="px-8 pt-5">
        <p className="text-forest">
          <span className="titulo-cond text-[1.75rem] uppercase">Equipamiento base</span>{" "}
          <span className="titulo-cond text-[1.35rem]">(en todos los P70)</span>
        </p>
        <ul className="mt-1.5 text-[1.17rem] leading-snug text-ink/85">
          {equipamientoDeSerie.map((it, i) => (
            <li key={it} className={renglon(i)}>
              {it}
            </li>
          ))}
        </ul>
      </div>

      <p className="mt-auto flex items-center gap-2.5 px-8 pt-6 pb-5 font-cond text-[1.4rem] font-semibold text-forest uppercase">
        <span aria-hidden className="text-[1.8rem] leading-none">↘</span> Pedí tu cotización en {site.dominio}
      </p>
      <FlyerFooter />
    </main>
  );
}
