import { Redirect } from "expo-router";
import { Pressable, ScrollView, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { CuboQueSeArma, Exponente } from "@/components/cubo";
import { Icono, type NombreIcono } from "@/components/icono";
import { Texto } from "@/components/texto";
import { entrarComo, INICIO, type Rol, useRol } from "@/rol";
import { canto, color, espacio } from "@/theme";

const ROLES: readonly { rol: Rol; icono: NombreIcono; titulo: string; dice: string }[] = [
  {
    rol: "compra",
    icono: "canasta",
    titulo: "Vengo a comprar",
    dice: "Arma tu PC con piezas que encajan y recógela cuando esté lista.",
  },
  {
    rol: "vende",
    icono: "caja",
    titulo: "Atiendo la tienda",
    dice: "Cobra, prepara los pedidos y lleva la cuenta de lo que queda.",
  },
];
/** Lo primero que se ve: de qué lado del mostrador está. */
export function Entrada() {
  const rol = useRol((s) => s.rol),
    m = useSafeAreaInsets();
  if (rol) return <Redirect href={INICIO[rol]} />;
  return (
    <ScrollView
      style={{ backgroundColor: color.tinta }}
      contentContainerStyle={{
        flexGrow: 1,
        justifyContent: "center",
        gap: espacio.xl,
        padding: espacio.lg,
        paddingTop: m.top + espacio.xxl,
        paddingBottom: m.bottom + espacio.xl,
      }}
    >
      <View style={{ gap: espacio.lg }}>
        <CuboQueSeArma t={132} />
        <View style={{ flexDirection: "row", gap: 5 }} accessible accessibilityLabel="Al Cubo">
          <Texto de="portada" tinta="papel" style={{ fontSize: 44, lineHeight: 50, letterSpacing: -1.2 }}>
            Al Cubo
          </Texto>
          <View style={{ paddingTop: 5 }}>
            <Exponente alto={21} />
          </View>
        </View>
      </View>
      <Texto de="titulo" tinta="papel" accessibilityRole="header">
        ¿Cómo vas a usar la app?
      </Texto>
      <View style={{ gap: espacio.md }}>
        {ROLES.map((r) => (
          <Pressable
            key={r.rol}
            accessibilityRole="button"
            accessibilityLabel={`${r.titulo}. ${r.dice}`}
            onPress={() => entrarComo(r.rol)}
            style={({ pressed }) => ({
              flexDirection: "row",
              alignItems: "center",
              gap: espacio.lg,
              padding: espacio.lg,
              borderRadius: canto.md,
              backgroundColor: pressed ? color.panel2 : color.papel,
            })}
          >
            <Icono de={r.icono} t={36} tinta="tinta" />
            <View style={{ flex: 1, gap: espacio.xs }}>
              <Texto de="titulo">{r.titulo}</Texto>
              <Texto tinta="tinta2">{r.dice}</Texto>
            </View>
          </Pressable>
        ))}
      </View>
      <Texto tinta="panel2">Puedes cambiar cuando quieras. Es una tienda de práctica: no se cobra nada.</Texto>
    </ScrollView>
  );
}
