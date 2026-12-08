"use client";

import { QuoteFormLazy } from "./QuoteFormLazy";
import { TextoStrong } from "@/components/ui/Strong";

/**
 * "Queremos saber de vos" y el formulario ahí mismo, en la página (Andrés, 20/11:
 * sin "Cotizá tu P70" ni el resumen; el nivel y el color elegidos igual viajan con el formulario).
 */
export function Cotizar() {
  return (
    <section id="cotizar" aria-labelledby="cotizar-title" className="max-lg:cv-auto relative overflow-hidden bg-paper pt-10 pb-12 lg:pt-14 lg:pb-16">
      <div className="mx-auto max-w-[1440px] px-4 sm:px-6 lg:px-10">
        {/* Con mayúscula solo la Q (Nico, 01/12), con la letra Strong de las historias (audio de Andrés del 02/12) */}
        {/* Misma medida que "Elegí tu P70" y "En acción" (Nico, 07/12) */}
        <h2 id="cotizar-title" className="slab font-display-x titulo-strong">
          {/* "de vos" va junto: si no entra en un renglón (celus chicos), corta "Queremos saber / de vos" */}
          <TextoStrong texto={"Queremos saber de vos"} />
        </h2>
        <div className="mt-7 max-w-[56rem] lg:mt-9">
          <QuoteFormLazy />
        </div>
      </div>
    </section>
  );
}
