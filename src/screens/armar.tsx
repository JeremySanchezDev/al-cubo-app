import { useRouter } from "expo-router";
import { useState } from "react";
import { Pressable, ScrollView, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { soles, unidades } from "@motor/dinero";
import { Boton } from "@/components/boton";
import { Icono } from "@/components/icono";
import { Foto, Linea, Opciones } from "@/components/piezas";
import { Texto } from "@/components/texto";
import { llevarTodas, useCarrito } from "@/compra";
import { costo, enLista, sugerir, type Uso, USOS } from "@/cubo/datos/compat";
import { CATEGORIAS, type Producto } from "@/cubo/datos/productos";
import { canto, color, espacio } from "@/theme";
import { MONTOS } from "@/textos";
import { useQuedan } from "@/tienda";

const HASTA = MONTOS.map((m) => [String(m), soles(m)] as const);

function Fila({ p, hay }: { p: Producto; hay: boolean }) {
  const router = useRouter();
  return (
    <Pressable
      accessibilityRole="button"
      onPress={() => router.push({ pathname: "/pieza/[id]", params: { id: p.id } })}
      style={({ pressed }) => ({
        flexDirection: "row",
        alignItems: "center",
        gap: espacio.md,
        paddingHorizontal: espacio.lg,
        paddingVertical: espacio.sm + 2,
        backgroundColor: pressed ? color.panel : color.papel,
      })}
    >
      <Foto id={p.id} t={52} />
      <View style={{ flex: 1 }}>
        <Texto de="menor" tinta={hay ? "tinta2" : "error"}>
          {CATEGORIAS[p.categoria].una}
          {hay ? "" : ", agotado"}
        </Texto>
        <Texto de="fuerte">{p.nombre}</Texto>
      </View>
      <Texto style={{ fontVariant: ["tabular-nums"] }}>{soles(p.precio)}</Texto>
    </Pressable>
  );
}
/** Para quien no sabe de piezas: dice para qué la quiere y cuánto gasta, y sale una computadora que encaja. */
export function Armar() {
  const router = useRouter(),
    abajo = useSafeAreaInsets().bottom,
    [uso, setUso] = useState<Uso>("estudio"),
    [hasta, setHasta] = useState("5000"),
    habia = useCarrito((s) => unidades(s.lineas) > 0),
    L = sugerir(uso, Number(hasta)) ?? [],
    quedan = useQuedan(),
    faltan = L.filter((p) => !quedan[p.id]).map((p) => p.nombre);
  return (
    <View style={{ flex: 1, backgroundColor: color.papel }}>
      <ScrollView contentContainerStyle={{ paddingBottom: espacio.xl }}>
        <View style={{ gap: espacio.md, padding: espacio.lg, paddingBottom: 0 }}>
          <Texto de="titulo">¿Para qué la usarás más?</Texto>
          <View accessibilityRole="radiogroup" style={{ gap: espacio.sm }}>
            {(Object.keys(USOS) as Uso[]).map((u) => {
              const si = u === uso;
              return (
                <Pressable
                  key={u}
                  accessibilityRole="radio"
                  accessibilityState={{ checked: si }}
                  onPress={() => setUso(u)}
                  style={({ pressed }) => ({
                    flexDirection: "row",
                    alignItems: "center",
                    gap: espacio.md,
                    padding: espacio.md,
                    borderRadius: canto.sm,
                    borderWidth: 1.5,
                    borderColor: si ? color.tinta : color.linea,
                    backgroundColor: si ? color.tinta : pressed ? color.panel : color.blanco,
                  })}
                >
                  <View style={{ flex: 1 }}>
                    <Texto de="fuerte" tinta={si ? "blanco" : "tinta"}>
                      {USOS[u].nombre}
                    </Texto>
                    <Texto de="menor" tinta={si ? "panel2" : "tinta2"}>
                      {USOS[u].detalle}
                    </Texto>
                  </View>
                  {si && <Icono de="bien" tinta="senal" />}
                </Pressable>
              );
            })}
          </View>
          <Texto de="titulo" style={{ paddingTop: espacio.md }}>
            ¿Hasta cuánto quieres gastar?
          </Texto>
        </View>
        <Opciones corre de={HASTA} elegida={hasta} alElegir={setHasta} />
        <View style={{ gap: espacio.xs, padding: espacio.lg, paddingTop: espacio.sm }}>
          <Texto de="titulo">Tu computadora</Texto>
          <Texto tinta="tinta2">Todas las piezas encajan entre sí. No incluye monitor, teclado ni mouse.</Texto>
          {faltan.length > 0 && <Texto tinta="error">Por ahora no hay {enLista(faltan)}. Lleva el resto.</Texto>}
        </View>
        <Linea />
        {L.map((p) => (
          <View key={p.id}>
            <Fila p={p} hay={!!quedan[p.id]} />
            <Linea />
          </View>
        ))}
      </ScrollView>
      <View
        style={{
          gap: espacio.sm,
          padding: espacio.md,
          paddingBottom: abajo + espacio.md,
          borderTopWidth: 1,
          borderColor: color.linea,
        }}
      >
        {habia && (
          <Texto de="menor" tinta="tinta2">
            Reemplaza lo que ya llevas en tu pedido.
          </Texto>
        )}
        <Boton
          texto="Llevar todas"
          variante="senal"
          dato={soles(costo(L))}
          alTocar={() => {
            llevarTodas(L.map((p) => p.id));
            router.dismissTo("/compra/pedido");
          }}
        />
      </View>
    </View>
  );
}
