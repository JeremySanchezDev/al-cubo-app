import { Image } from "expo-image";
import { Stack, useLocalSearchParams, useRouter } from "expo-router";
import { openBrowserAsync } from "expo-web-browser";
import { useState } from "react";
import { ScrollView, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { enlaceDe } from "@motor/codigo";
import { cuantos } from "@motor/dinero";
import { Boton } from "@/components/boton";
import { EncajaCon } from "@/components/encaje";
import { Cantidad, DibujoQr, Falta, Linea, Nada, Opciones, Precio, Quedan } from "@/components/piezas";
import { Texto } from "@/components/texto";
import { agregar, llevar, useCarrito } from "@/compra";
import { useRol } from "@/rol";
import { caja, libro, TIENDA, useCaja, useHay } from "@/tienda";
import { color, espacio } from "@/theme";
import { datos, existe, type Producto, producto } from "@/cubo/datos/productos";
import { FOTOS } from "@/cubo/fotos";

const MOTIVOS = [
    ["compra", "Llegaron"],
    ["merma", "Se dañaron"],
  ] as const,
  VACIA: never[] = [];

/** Los datos que deciden la compra, como en la ficha del fabricante. */
const Dato = ({ que, es }: { que: string; es: string }) => (
  <View
    accessible
    style={{
      flexDirection: "row",
      gap: espacio.md,
      paddingVertical: espacio.sm + 2,
      borderBottomWidth: 1,
      borderColor: color.linea,
    }}
  >
    <Texto tinta="tinta2" style={{ width: 132 }}>
      {que}
    </Texto>
    <Texto de="fuerte" style={{ flex: 1 }}>
      {es}
    </Texto>
  </View>
);
/** Entran o salen piezas, siempre con su motivo. */
function Existencias({ p }: { p: Producto }) {
  const [abre, setAbre] = useState(false),
    [m, setM] = useState<(typeof MOTIVOS)[number][0]>("compra"),
    [n, setN] = useState(1),
    [falta, setFalta] = useState(""),
    quedan = useHay(p.id),
    guardar = async (): Promise<void> => {
      const r = await libro.hacer({ t: "mover", id: p.id, n: m === "merma" ? -n : n, motivo: m });
      setFalta(r.bien ? "" : r.falta);
      if (r.bien) {
        setAbre(false);
        setN(1);
      }
    };
  return (
    <View style={{ gap: espacio.md }}>
      <View style={{ flexDirection: "row", alignItems: "center", justifyContent: "space-between" }}>
        <Texto de="titulo">Existencias: {quedan}</Texto>
        <Boton texto={abre ? "Cancelar" : "Cambiar"} variante="callado" alTocar={() => setAbre(!abre)} />
      </View>
      {abre && (
        <>
          <Opciones de={MOTIVOS} elegida={m} alElegir={setM} />
          <View style={{ flexDirection: "row", alignItems: "center", gap: espacio.lg }}>
            <Cantidad id={p.id} n={n} tope={m === "merma" ? quedan : 999} alCambiar={(k) => setN(Math.max(1, k))} />
            <Boton
              texto={m === "merma" ? `Quitar ${n}` : `Agregar ${n}`}
              alTocar={() => void guardar()}
              style={{ flex: 1 }}
            />
          </View>
          <Falta>{falta}</Falta>
        </>
      )}
    </View>
  );
}
export function Pieza() {
  const router = useRouter(),
    { id } = useLocalSearchParams<{ id: string }>(),
    abajo = useSafeAreaInsets().bottom,
    compra = useRol((s) => s.rol) === "compra",
    enCuenta = useCaja((s) => (s.hecha ? 0 : cuantos(s.lineas, id))),
    lineas = useCarrito((s) => s.lineas),
    deCuenta = useCaja((s) => (s.hecha ? VACIA : s.lineas)),
    enPedido = cuantos(lineas, id),
    lleva = compra ? enPedido : enCuenta,
    quedan = useHay(id);
  if (!existe(id)) return <Nada>Esa pieza no está en la tienda.</Nada>;
  const p = producto(id);
  return (
    <View style={{ flex: 1, backgroundColor: color.papel }}>
      <Stack.Screen options={{ title: p.nombre }} />
      <ScrollView contentContainerStyle={{ paddingBottom: espacio.xl }}>
        <View style={{ backgroundColor: color.panel }}>
          <Image
            source={FOTOS[id]}
            style={{ height: 280 }}
            contentFit="contain"
            accessibilityLabel={`Foto de ${p.nombre}`}
          />
        </View>
        <View style={{ gap: espacio.xl, padding: espacio.lg }}>
          <View style={{ gap: espacio.xs }}>
            <Texto de="portada">{p.nombre}</Texto>
            <Quedan id={id} />
            <View style={{ paddingTop: espacio.sm }}>
              <Precio de={p.precio} />
            </View>
          </View>
          <EncajaCon p={p} lineas={compra ? lineas : deCuenta} que={compra ? "lo que llevas" : "lo de la cuenta"} />
          <Texto>{p.intro}</Texto>
          <View>
            {datos(p).map(([que, es]) => (
              <Dato key={que} que={que} es={es} />
            ))}
          </View>
          <View style={{ gap: espacio.xs }}>
            <Texto de="fuerte">Antes de elegirla</Texto>
            <Texto tinta="tinta2">{p.consejo}</Texto>
          </View>
          <Linea />
          {!compra && (
            <>
              <Existencias p={p} />
              <Linea />
            </>
          )}
          <View style={{ flexDirection: "row", alignItems: "center", gap: espacio.lg }}>
            <View style={{ width: 124, height: 124, backgroundColor: color.blanco }}>
              <DibujoQr texto={enlaceDe(TIENDA, id)} nombre={`Código QR de ${p.nombre}`} />
            </View>
            <View style={{ flex: 1, gap: espacio.sm }}>
              <Texto tinta="tinta2">Su código. Con cualquier celular abre esta pieza en la tienda 3D.</Texto>
              <Boton
                texto="Verla en 3D"
                variante="secundario"
                alTocar={() => void openBrowserAsync(enlaceDe(TIENDA, id))}
              />
            </View>
          </View>
        </View>
      </ScrollView>
      <View
        style={{
          flexDirection: "row",
          alignItems: "center",
          gap: espacio.lg,
          padding: espacio.md,
          paddingBottom: abajo + espacio.md,
          borderTopWidth: 1,
          borderColor: color.linea,
        }}
      >
        {lleva > 0 && (
          <Cantidad id={id} n={lleva} tope={quedan} alCambiar={(n) => (compra ? llevar(id, n) : caja.poner(id, n))} />
        )}
        <Boton
          texto={
            lleva
              ? compra
                ? "Ver mi pedido"
                : "Ver la cuenta"
              : quedan
                ? `Agregar a ${compra ? "mi pedido" : "la cuenta"}`
                : "Agotado"
          }
          apagado={!lleva && !quedan}
          alTocar={() =>
            lleva
              ? compra
                ? router.dismissTo("/compra/pedido")
                : router.push("/cuenta")
              : compra
                ? agregar(id)
                : void caja.pasar(id)
          }
          style={{ flex: 1 }}
        />
      </View>
    </View>
  );
}
