import type { Linea } from "@motor/dinero";
import { BREVE, type Choque, encaja, faltan, paraArmar, revisar } from "@/cubo/datos/compat";
import { type Categoria, CATEGORIAS, existe, type Producto } from "@/cubo/datos/productos";

/** Las piezas de una cuenta. El armado se cobra ahí mismo, pero no es una pieza. */
export const piezasDe = <L extends Linea>(L: readonly L[]): L[] => L.filter((l) => existe(l.id));
/** Las que irían a una sola computadora. */
export const equipoDe = (L: readonly Linea[]): Producto[] => paraArmar(piezasDe(L));

export interface Repaso {
  equipo: Producto[];
  /** lo que no entra o no enciende */ malos: Choque[];
  /** lo que funciona, pero conviene saber */ avisos: Choque[];
  faltan: Categoria[];
  /** tiene todo y todo encaja: se puede pedir armada */ completa: boolean;
}
/** Cómo va la computadora que saldría de ahí. null: son piezas sueltas y no hay nada que opinar. */
export function repasar(L: readonly Linea[]): Repaso | null {
  const equipo = equipoDe(L);
  if (equipo.length < 2 || equipo.every((p) => p.categoria === equipo[0]!.categoria)) return null;
  const C = revisar(equipo),
    malos = C.filter((c) => c.nivel === "error"),
    F = faltan(equipo);
  return {
    equipo,
    malos,
    avisos: C.filter((c) => c.nivel === "aviso"),
    faltan: F,
    completa: !malos.length && !F.length,
  };
}
/** Por qué no iría con lo que ya se lleva, en dos o tres palabras. null: encaja. */
export function choca(p: Producto, E: readonly Producto[]): string | null {
  const c = E.length ? encaja(p, E).find((x) => x.nivel === "error") : undefined;
  return c ? BREVE[c.regla] : null;
}
/** Lo que hay que saber de una pieza frente a lo que ya se lleva. null: no hay con qué compararla. */
export function frente(p: Producto, E: readonly Producto[]): { nivel: "bien" | Choque["nivel"]; L: Choque[] } | null {
  if (!E.some((x) => x.id !== p.id && (x.categoria !== p.categoria || CATEGORIAS[p.categoria].tope > 1))) return null;
  const C = encaja(p, E),
    malos = C.filter((c) => c.nivel === "error"),
    L = malos.length ? malos : C.slice(0, 1);
  return { nivel: malos.length ? "error" : L.length ? "aviso" : "bien", L };
}
