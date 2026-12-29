import { useRouter } from "expo-router";
import type { ReactNode } from "react";
import { Pressable, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import type { Nube } from "@motor/ventas/nube";
import { useRol } from "@/rol";
import { nube, useCompras } from "@/tienda";
import { canto, color, DEDO, espacio } from "@/theme";
import { AlCubo } from "./cubo";
import { Icono } from "./icono";
import { Texto } from "./texto";

const DICE = {
  aqui: "Solo en este celular",
  guardando: "Guardando…",
  "al-dia": "Guardado en la nube",
  "sin-red": "Sin conexión",
} as const;
/** Dónde está lo vendido, siempre a la vista, y la puerta para unir esta caja con la de otro equipo. */
function EnNube({ nube }: { nube: Nube }) {
  const router = useRouter(),
    { use: useNube } = nube,
    estado = useNube((s) => s.estado);
  return (
    <Senal
      dice={DICE[estado]}
      va={estado === "sin-red" ? "corte" : estado === "al-dia" ? "llena" : "vacia"}
      abre="Equipos y rol"
      alTocar={() => router.push("/equipos")}
    />
  );
}
function SinNube() {
  const router = useRouter();
  return <Senal dice={DICE.aqui} va="vacia" abre="Equipos y rol" alTocar={() => router.push("/equipos")} />;
}
/** En qué tienda está comprando. */
function EnTienda() {
  const router = useRouter(),
    en = useCompras((s) => s.clave),
    estado = useCompras((s) => s.estado);
  return (
    <Senal
      dice={
        !en
          ? "De práctica"
          : estado === "sin-red"
            ? DICE["sin-red"]
            : estado === "no-hay"
              ? "Ya no existe"
              : "Conectada"
      }
      va={!en ? "vacia" : estado === "al-dia" ? "llena" : "corte"}
      abre="Tienda y rol"
      alTocar={() => router.push("/mi-tienda")}
    />
  );
}
function Senal({
  dice,
  va,
  abre,
  alTocar,
}: {
  dice: string;
  va: "llena" | "vacia" | "corte";
  /** a dónde lleva, para quien no ve el dibujo */ abre: string;
  alTocar(): void;
}) {
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={`${dice}. ${abre}`}
      onPress={alTocar}
      style={({ pressed }) => ({
        flexDirection: "row",
        alignItems: "center",
        gap: espacio.sm,
        minHeight: DEDO,
        paddingHorizontal: espacio.sm,
        marginRight: -espacio.sm,
        borderRadius: canto.sm,
        backgroundColor: pressed ? color.tinta3 : "transparent",
      })}
    >
      <View
        style={{
          width: 10,
          height: 10,
          borderWidth: 2,
          borderRadius: va === "corte" ? 0 : canto.redondo,
          borderColor: va === "corte" ? color.blanco : color.senal,
          backgroundColor: va === "llena" ? color.senal : "transparent",
          transform: [{ rotate: va === "corte" ? "45deg" : "0deg" }],
        }}
      />
      <Texto de="menor" tinta="blanco">
        {dice}
      </Texto>
      <Icono de="persona" tinta="blanco" />
    </Pressable>
  );
}
export function Cabeza({ titulo, children }: { titulo: string; children?: ReactNode }) {
  // en un navegador las pestañas flotan arriba; en el celular van abajo
  const compra = useRol((s) => s.rol) === "compra",
    arriba = useSafeAreaInsets().top + (process.env.EXPO_OS === "web" ? 56 : 0);
  return (
    <View
      style={{
        backgroundColor: color.tinta,
        paddingTop: arriba + espacio.sm,
        paddingHorizontal: espacio.lg,
        paddingBottom: espacio.md,
      }}
    >
      <AlCubo
        titulo={
          <Texto de="portada" tinta="papel" accessibilityRole="header" numberOfLines={1} style={{ flexShrink: 1 }}>
            {titulo}
          </Texto>
        }
      >
        {compra ? <EnTienda /> : nube ? <EnNube nube={nube} /> : <SinNube />}
      </AlCubo>
      {children && <View style={{ paddingTop: espacio.sm }}>{children}</View>}
    </View>
  );
}
