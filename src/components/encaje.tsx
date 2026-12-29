import { useRouter } from "expo-router";
import { Pressable, View } from "react-native";
import type { Linea } from "@motor/dinero";
import { equipoDe, frente, repasar } from "@/armado";
import { verOpciones } from "@/busqueda";
import { type Choque, consumo, enLista, una } from "@/cubo/datos/compat";
import { type Categoria, type Producto, producto } from "@/cubo/datos/productos";
import { canto, color, espacio } from "@/theme";
import { CORTO, VARIAS } from "@/textos";
import { Icono, Tipo } from "./icono";
import { Texto } from "./texto";

function Choca({ c, children }: { c: Choque; children?: React.ReactNode }) {
  const mal = c.nivel === "error";
  return (
    <View style={{ flexDirection: "row", gap: espacio.sm }}>
      <Icono de="alerta" t={20} tinta={mal ? "error" : "tinta"} />
      <View style={{ flex: 1, gap: espacio.xs }}>
        <Texto de={mal ? "fuerte" : "cuerpo"}>{c.texto}</Texto>
        <Texto tinta="tinta2">{c.arreglo}</Texto>
        {children}
      </View>
    </View>
  );
}
const Bien = ({ children }: { children: string }) => (
  <View style={{ flexDirection: "row", alignItems: "center", gap: espacio.sm }}>
    <Icono de="bien" tinta="bien" />
    <Texto de="fuerte" tinta="bien" style={{ flex: 1 }}>
      {children}
    </Texto>
  </View>
);
const caja = (mal: boolean) =>
  ({
    gap: espacio.md,
    padding: espacio.lg,
    borderRadius: canto.sm,
    borderLeftWidth: 4,
    borderLeftColor: mal ? color.error : color.senal,
    backgroundColor: mal ? color.error2 : color.blanco,
  }) as const;

/** Cómo va la computadora que saldría de este pedido. Solo opina si parece que se está armando una. */
export function Encaje({ lineas, vende = false }: { lineas: readonly Linea[]; vende?: boolean }) {
  const router = useRouter(),
    r = repasar(lineas);
  if (!r) return null;
  const fuente = una(r.equipo, "fuente"),
    ver = (c: Categoria): void => {
      verOpciones(c);
      router.navigate("/compra");
    };
  if (r.malos.length)
    return (
      <View style={caja(true)} accessibilityLiveRegion="polite">
        {vende && <Texto de="titulo">No encajan. Avísale antes de cobrar</Texto>}
        {r.malos.map((c) => {
          const cual = producto(c.piezas[0]!).categoria;
          return (
            <Choca key={c.regla} c={c}>
              {!vende && (
                <Pressable
                  accessibilityRole="button"
                  onPress={() => ver(cual)}
                  hitSlop={6}
                  style={({ pressed }) => ({ minHeight: 40, justifyContent: "center", opacity: pressed ? 0.6 : 1 })}
                >
                  <Texto de="fuerte" style={{ textDecorationLine: "underline" }}>
                    Ver {VARIAS[cual]} que encajan
                  </Texto>
                </Pressable>
              )}
            </Choca>
          );
        })}
      </View>
    );
  return (
    <View style={caja(false)} accessibilityLiveRegion="polite">
      <Bien>{r.completa ? "Computadora completa: todo encaja" : "Todo encaja hasta ahora"}</Bien>
      {r.faltan.length > 0 &&
        (vende ? (
          <Texto>Para que encienda falta: {enLista(r.faltan.map((c) => CORTO[c].toLowerCase()))}.</Texto>
        ) : (
          <View style={{ gap: espacio.sm }}>
            <Texto>Para que encienda falta:</Texto>
            <View style={{ flexDirection: "row", flexWrap: "wrap", gap: espacio.sm }}>
              {r.faltan.map((c) => (
                <Pressable
                  key={c}
                  accessibilityRole="button"
                  accessibilityLabel={`Ver ${VARIAS[c]} que encajan`}
                  onPress={() => ver(c)}
                  style={({ pressed }) => ({
                    minHeight: 44,
                    flexDirection: "row",
                    alignItems: "center",
                    gap: espacio.sm,
                    paddingHorizontal: espacio.md,
                    borderRadius: canto.sm,
                    borderWidth: 1.5,
                    borderColor: color.borde,
                    backgroundColor: pressed ? color.panel : color.blanco,
                  })}
                >
                  <Tipo de={c} />
                  <Texto de="menor">{CORTO[c]}</Texto>
                </Pressable>
              ))}
            </View>
          </View>
        ))}
      {r.avisos.map((c) => (
        <Choca key={c.regla} c={c} />
      ))}
      {r.completa && !r.avisos.length && fuente && (
        <Texto tinta="tinta2">
          Puede pedir hasta {consumo(r.equipo)} W y la fuente da {fuente.vatios}.
        </Texto>
      )}
    </View>
  );
}
/** Lo primero que hay que saber de una pieza: si sirve con las que ya se llevan. */
export function EncajaCon({ p, lineas, que }: { p: Producto; lineas: readonly Linea[]; que: string }) {
  const f = frente(p, equipoDe(lineas));
  if (!f) return null;
  return (
    <View style={caja(f.nivel === "error")}>
      {f.nivel === "error" ? (
        <Texto de="titulo">No encaja con {que}</Texto>
      ) : (
        <Bien>{f.nivel === "aviso" ? "Encaja, con un detalle" : `Encaja con ${que}`}</Bien>
      )}
      {f.L.map((c) => (
        <Choca key={c.regla} c={c} />
      ))}
    </View>
  );
}
