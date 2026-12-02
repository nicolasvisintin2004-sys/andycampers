import { Fragment } from "react";

/**
 * "P70" con la letra del logo: el vector que pasó Andrés (Logo P70.svg, 19/11), copiado tal cual del archivo,
 * sin redondear ni inclinar nada (Nico, 02/12: "así como está, ponela"). Son las tres piezas rellenas: 7, 0 y P.
 * Toma el color del texto (currentColor); el tamaño, de la clase (alto o ancho).
 */
const D = [
  "M12386.45 12179.76c0,0 6286.57,0 6286.57,0 0,0 -312.49,1828.99 -312.49,1828.99 0,0 -4007.23,6157.89 -4007.23,6157.89 0,0 -3124.9,0 -3124.9,0 0,0 4117.52,-5863.78 4117.52,-5863.78 0,0 -3382.24,0 -3382.24,0 0,0 422.77,-2123.1 422.77,-2123.1z",
  "M21475.65 12179.76c0,0 1383.62,0 1383.62,0 1488.1,0 2705.63,1217.68 2705.63,2705.64 0,0 0,2575.62 0,2575.62 0,1487.96 -1217.67,2705.62 -2705.63,2705.62 0,0 -1383.62,0 -1383.62,0 -1487.96,0 -2705.62,-1217.52 -2705.62,-2705.62 0,0 0,-2575.62 0,-2575.62 0,-1488.1 1217.52,-2705.64 2705.62,-2705.64zm561.32 1951.8c0,0 0.02,0 0.02,0 2.37,0 4.75,0.01 7.09,0.03 51.74,0.39 195.46,0.37 247.19,0 2.21,-0.01 4.44,-0.03 6.66,-0.03 0,0 0.02,0 0.02,0 2.37,0 4.75,0.01 7.1,0.03 494.69,3.83 898.2,409.74 898.2,905.26 0,0 0,2272.7 0,2272.7 0,492.55 -398.66,896.52 -889.25,905.16 -5.33,0.08 -10.71,0.13 -16.05,0.13 0,0 -0.02,0 -0.02,0 -5.74,0 -11.51,-0.06 -17.23,-0.16 -46.33,-0.87 -181.37,-0.77 -227.66,0.03 -5.33,0.08 -10.7,0.13 -16.05,0.13 0,0 -0.02,0 -0.02,0 -5.76,0 -11.5,-0.06 -17.24,-0.16 -490.9,-9.24 -888.05,-412.68 -888.05,-905.13 0,0 0,-2272.7 0,-2272.7 0,-495.69 403.75,-901.65 898.62,-905.26 2.23,-0.01 4.45,-0.03 6.67,-0.03z",
  "M11208.85 15890.21c121.68,-531.18 274.37,-1573.22 174.61,-2147.82 -140.38,-808.58 -1181.6,-1550.52 -2177,-1550.75 0,0 -3889.89,-0.94 -3889.89,-0.94 0,0 -1195.73,7915.06 -1195.73,7915.06 0,0 2415.37,60.88 2415.37,60.88 0,0 404.36,-2629.95 404.36,-2629.95 0,0 1578.96,4.47 1578.96,4.47 820.66,2.32 2347.05,-156.96 2689.32,-1650.95zm-2733.46 -162.04c0,0 -1201.46,0 -1201.46,0 0,0 274.09,-1718.7 274.09,-1718.7 0,0 1033.1,5.58 1033.1,5.58 302.66,1.63 568.81,140.84 503.51,584.93 0,0 -91.04,619.11 -91.04,619.11 -60.34,410.38 -261.13,509.08 -518.2,509.08z",
];

/**
 * Un texto con "P70" adentro, con el P70 dibujado con la letra del logo (Andrés, 27/11: en títulos y
 * botones; dentro de frases queda escrito normal). El alto del P70 es el de las mayúsculas del texto.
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
    // overflow visible: el 0 llega justo al borde de abajo y al de la derecha del recuadro, y el recuadro le comía
    // el borde y lo dejaba cortado en recto (Nico, 02/12). Así el dibujo se ve entero, con el mismo tamaño.
    <svg viewBox="4110 12170 21470 8010" overflow="visible" className={className} fill="currentColor" fillRule="evenodd" {...(title ? { role: "img", "aria-label": title } : { "aria-hidden": true })}>
      {D.map((d) => (
        <path key={d.slice(0, 12)} d={d} />
      ))}
    </svg>
  );
}
