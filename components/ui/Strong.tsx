import { Fragment } from "react";
import { HUECOS, PALABRAS } from "./strong-datos";

/**
 * Textos con la letra "Strong" de las historias de Instagram (pedido de Andrés, audio del 02/12): no está publicada
 * en ningún lado, así que cada texto se redibujó en vector a partir de capturas que hizo Nico (03/12) — ver
 * entregas/03-12/strong. Solo se pueden escribir las palabras que están en strong-datos.ts.
 *
 * Cada palabra es un dibujo del color del texto, apoyado en la línea de base, con la mayúscula del alto `alto`
 * (en em del texto que la rodea). Entre palabras puede cortar renglón, como un texto normal. El texto de verdad
 * queda escondido para Google y los lectores de pantalla.
 */
const HUECO = 230; // entre palabras que no vinieron juntas en una captura ("tu P70", "ANDYCAMPERS P70")

const em = (alto: string, n: number) => `calc(${alto} * ${(n / 1000).toFixed(4)})`;

export function PalabraStrong({ palabra, alto = "0.72em", hueco = 0, className = "" }: { palabra: string; alto?: string; hueco?: number; className?: string }) {
  const p = PALABRAS[palabra];
  if (!p) throw new Error(`"${palabra}" no está dibujada con la letra Strong (components/ui/strong-datos.ts)`);
  return (
    // overflow visible: los acentos, la g y lo redondo (el 0) se pasan del recuadro de la mayúscula
    <svg
      aria-hidden
      viewBox={`0 -1000 ${p.ancho} 1000`}
      overflow="visible"
      fill="currentColor"
      fillRule="evenodd"
      className={`inline-block align-baseline ${className}`}
      style={{ height: alto, width: em(alto, p.ancho), marginRight: hueco ? em(alto, hueco) : undefined }}
    >
      <path d={p.d} />
    </svg>
  );
}

/**
 * Con un espacio duro ( ) entre dos palabras, no se separan al cortar renglón ("de vos"): van juntas en un
 * grupo que no corta (entre dos dibujos el navegador puede cortar aunque no haya espacio).
 */
export function TextoStrong({ texto, alto = "0.72em" }: { texto: string; alto?: string }) {
  const ws = texto.split(/[  ]/);
  const hueco = (i: number) => (i < ws.length - 1 ? (HUECOS[`${ws[i]} ${ws[i + 1]}`] ?? HUECO) : 0);
  // Grupos de palabras unidas por espacio duro, con el índice de cada palabra en el texto
  const grupos: number[][] = [[]];
  let k = 0;
  for (const parte of texto.split(" ")) {
    grupos[grupos.length - 1].push(...parte.split(" ").map(() => k++));
    grupos.push([]);
  }
  return (
    <>
      <span className="sr-only">{texto.replace(/ /g, " ")}</span>
      {grupos
        .filter((g) => g.length)
        .map((g, j, todos) => {
          const palabras = g.map((i) => <PalabraStrong key={i} palabra={ws[i]} alto={alto} hueco={hueco(i)} />);
          return (
            <Fragment key={j}>
              {g.length > 1 ? <span className="whitespace-nowrap">{palabras}</span> : palabras}
              {j < todos.length - 1 && <wbr />}
            </Fragment>
          );
        })}
    </>
  );
}
