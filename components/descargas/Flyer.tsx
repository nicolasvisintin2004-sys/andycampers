import { site } from "@/config/site";
import { IconFacebook, IconInstagram } from "@/components/ui/Icons";
import { ConP70 } from "@/components/ui/LogoP70";
import { TextoStrong } from "@/components/ui/Strong";

/**
 * Piezas de los flyers de andycampers, para las descargas (catálogo y PDF):
 * el encabezado con el bloque verde y el logo, y la barra grafito del pie.
 */
/** Catálogo (Andrés, 20/11): arriba de todo "Andycampers P70", sin el logo suelto al costado. Con la letra Strong (03/12). */
export function FlyerHeaderMarca() {
  return (
    <header className="overflow-hidden pl-8">
      <p className="slab font-display-x text-[2.15rem] uppercase">
        <TextoStrong texto="ANDYCAMPERS P70" alto="0.8em" />
      </p>
    </header>
  );
}

export function FlyerHeader({ titulo, chico = false }: { titulo: string; chico?: boolean }) {
  return (
    <header className="flex items-center justify-between gap-6 overflow-hidden pl-8">
      {/* El P70 con la letra del logo, como en todos los títulos (Nico, 02/12) */}
      <p className={`slab font-display-x uppercase ${chico ? "text-[2.6rem]" : "text-[3.4rem]"}`}>
        <ConP70 texto={titulo} />
      </p>
      <p className={`font-display-x pr-8 text-forest uppercase ${chico ? "text-[1.55rem]" : "text-[2rem]"}`}>
        <TextoStrong texto="ANDYCAMPERS" />
      </p>
    </header>
  );
}

export function FlyerFooter() {
  return (
    <footer className="flex items-center justify-between bg-grafito px-8 py-5 text-white">
      <span className="flex items-center gap-4">
        <IconInstagram className="size-8" />
        <IconFacebook className="size-8" />
      </span>
      <span className="font-cond text-[1.35rem] font-semibold tracking-[0.08em] uppercase">{site.dominio}</span>
    </footer>
  );
}
