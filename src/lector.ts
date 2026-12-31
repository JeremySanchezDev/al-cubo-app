import { enlaceCaja, enlacePedido, enlaceTienda, leerCodigo, leerLista, TIENDAS } from "@motor/codigo";
import type { Linea } from "@motor/dinero";

/** Lo que dice un código visto por la cámara. */
export type Visto =
  | { que: "pieza"; id: string }
  | { que: "caja" | "tienda"; clave: string }
  | { que: "pedido"; numero: string }
  | { que: "lista"; lineas: Linea[] }
  | { que: "nada"; falta: string };

const CLAVE = /^[\w-]{32,64}$/,
  NUMERO = /^R\d{4}-[A-Z]{3}$/;
export function leer(texto: string, ids: Iterable<string>): Visto {
  const t = texto.trim(),
    aqui = enlaceCaja("al-cubo", ""),
    alla = enlaceCaja("raiz-cuadrada", ""),
    tienda = enlaceTienda("al-cubo", ""),
    pedido = enlacePedido("al-cubo", "");
  if (t.startsWith(aqui) && CLAVE.test(t.slice(aqui.length))) return { que: "caja", clave: t.slice(aqui.length) };
  if (t.startsWith(tienda) && CLAVE.test(t.slice(tienda.length)))
    return { que: "tienda", clave: t.slice(tienda.length) };
  if (t.startsWith(pedido) && NUMERO.test(t.slice(pedido.length)))
    return { que: "pedido", numero: t.slice(pedido.length) };
  if (t.startsWith(alla)) return { que: "nada", falta: `Ese código abre la caja de ${TIENDAS["raiz-cuadrada"]}.` };
  const todos = new Set(ids),
    lineas = leerLista(t, "al-cubo", (id) => todos.has(id));
  if (lineas) return lineas.length ? { que: "lista", lineas } : { que: "nada", falta: "Esa lista está vacía." };
  const x = leerCodigo(t, "al-cubo", todos);
  if (x && "id" in x) return { que: "pieza", id: x.id };
  return { que: "nada", falta: x?.falta ?? "Ese código no es de la tienda." };
}
/** La cámara ve el mismo código muchas veces por segundo. Cuenta una vez, hasta que deje de verlo un momento. */
export function unaVez(ausencia = 1200, reloj: () => number = Date.now): (texto: string) => boolean {
  const visto = new Map<string, number>();
  return (texto) => {
    const ahora = reloj(),
      nuevo = ahora - (visto.get(texto) ?? -Infinity) > ausencia;
    visto.set(texto, ahora);
    return nuevo;
  };
}
