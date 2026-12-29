import { create } from "zustand";
import type { Categoria } from "@/cubo/datos/productos";

/** Lo que se busca en el catálogo. Va aparte porque «Ver memorias que encajan» lo cambia desde otras pantallas. */
export interface Busqueda {
  texto: string;
  categoria: Categoria | null;
  /** solo lo que sirve con lo que ya se lleva */ encajan: boolean;
}
export const SIN_BUSCAR: Busqueda = { texto: "", categoria: null, encajan: false };
export const useBusqueda = create<Busqueda>()(() => SIN_BUSCAR);
export const buscarPiezas = (x: Partial<Busqueda>): void => useBusqueda.setState(x);
/** Las de ese tipo que van con lo que ya lleva. */
export const verOpciones = (categoria: Categoria): void =>
  useBusqueda.setState({ texto: "", categoria, encajan: true });
