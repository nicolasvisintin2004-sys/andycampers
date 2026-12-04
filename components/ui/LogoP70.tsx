import { Fragment } from "react";
import { PALABRAS } from "./strong-datos";

/**
 * "P70" con la letra Strong de las historias de Instagram (audio de Andrés del 02/12; vector redibujado de la
 * captura que hizo Nico el 03/12, ver components/ui/Strong.tsx). Antes era el vector del Logo P70.svg (19/11).
 * Toma el color del texto (currentColor); el tamaño, de la clase (alto = alto de la mayúscula, o ancho).
 */
const P70 = PALABRAS.P70;

/**
 * Un texto con "P70" adentro, con el P70 dibujado (Andrés, 27/11: en títulos y botones; dentro de frases queda
 * escrito normal). El alto del P70 es el de las mayúsculas del texto.
 */
export function ConP70({ texto, alto = "h-[0.72em]" }: { texto: string; alto?: string }) {
  const partes = texto.split("P70");
  return (
    <>
      {partes.map((p, i) => (
        <Fragment key={i}>
          {p}
          {i < partes.length - 1 && (
            <>
              <LogoP70 title={null} className={`inline-block w-auto align-baseline ${alto}`} />
              <span className="sr-only">P70</span>
            </>
          )}
        </Fragment>
      ))}
    </>
  );
}

export function LogoP70({ className = "", title = "P70" }: { className?: string; title?: string | null }) {
  return (
    // El recuadro es el de la mayúscula, apoyado en la línea de base. overflow visible: el 0 se pasa un poco por
    // arriba y por abajo (es redondo) y no se puede cortar en ningún lado (Nico, 02/12).
    <svg
      viewBox={`0 -1000 ${P70.ancho} 1000`}
      overflow="visible"
      className={className}
      fill="currentColor"
      fillRule="evenodd"
      {...(title ? { role: "img", "aria-label": title } : { "aria-hidden": true })}
    >
      <path d={P70.d} />
    </svg>
  );
}
