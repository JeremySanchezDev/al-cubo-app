import { Image } from "expo-image";
import { type ComponentRef, useEffect, useMemo, useRef } from "react";
import { type ColorValue, Pressable, ScrollView, TextInput, View } from "react-native";
import Svg, { Path } from "react-native-svg";
import { soles } from "@motor/dinero";
import { qr } from "@motor/qr";
import { POCO } from "@motor/ventas/libro";
import { articulo, useHay } from "@/tienda";
import { canto, color, DEDO, espacio, letra } from "@/theme";
import { FOTOS } from "@/cubo/fotos";
import { Icono, type NombreIcono } from "./icono";
import { Texto } from "./texto";

/** La foto sobre el gris de los estantes. */
export function Foto({ id, t = 60 }: { id: string; t?: number }) {
  return (
    <View style={{ width: t, height: t, padding: 3, borderRadius: canto.sm, backgroundColor: color.panel }}>
      <Image source={FOTOS[id]} style={{ flex: 1 }} contentFit="contain" accessible={false} />
    </View>
  );
}
/** El triángulo que marca el primer contacto de un procesador: aquí señala lo que ya llevas. */
export const Contacto = ({ t = 30 }: { t?: number }) => (
  <Svg width={t} height={t} viewBox="0 0 10 10" style={{ position: "absolute", top: 0, left: 0 }}>
    <Path d="M0 0h10L0 10z" fill={color.senal} />
  </Svg>
);
/** El precio como en la etiqueta del estante: sobre amarillo. */
export const Precio = ({ de }: { de: number }) => (
  <View
    style={{
      alignSelf: "flex-start",
      paddingHorizontal: espacio.md,
      paddingVertical: espacio.xs + 2,
      borderRadius: canto.sm,
      backgroundColor: color.senal,
    }}
  >
    <Texto de="portada" style={{ fontVariant: ["tabular-nums"] }}>
      {soles(de)}
    </Texto>
  </View>
);
/** Cuántos quedan. Con pocos o ninguno lo dice también con un dibujo, no solo con color. */
export function Quedan({ id }: { id: string }) {
  const n = useHay(id),
    poco = n <= POCO;
  if (articulo(id).servicio)
    return (
      <Texto de="menor" tinta="tinta2">
        Servicio
      </Texto>
    );
  return (
    <View style={{ flexDirection: "row", alignItems: "center", gap: espacio.xs }}>
      {poco && <Icono de="alerta" t={17} tinta={n ? "tinta2" : "error"} />}
      <Texto de="menor" tinta={n ? "tinta2" : "error"}>
        {n ? (n === 1 ? "Queda 1" : `Quedan ${n}`) : "Agotado"}
      </Texto>
    </View>
  );
}
export function BotonRedondo({
  de,
  dice,
  alTocar,
  apagado,
}: {
  de: NombreIcono;
  dice: string;
  alTocar(): void;
  apagado?: boolean;
}) {
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={dice}
      accessibilityState={{ disabled: !!apagado }}
      disabled={apagado}
      onPress={alTocar}
      hitSlop={4}
      style={({ pressed }) => ({
        width: 44,
        height: 44,
        alignItems: "center",
        justifyContent: "center",
        borderRadius: canto.sm,
        borderWidth: 1.5,
        borderColor: color.linea,
        backgroundColor: pressed ? color.panel2 : color.blanco,
        opacity: apagado ? 0.4 : 1,
      })}
    >
      <Icono de={de} />
    </Pressable>
  );
}
export function Cantidad({
  id,
  n,
  tope,
  alCambiar,
}: {
  id: string;
  n: number;
  tope: number;
  alCambiar(n: number): void;
}) {
  const { nombre } = articulo(id);
  return (
    <View style={{ flexDirection: "row", alignItems: "center" }}>
      <BotonRedondo de="menos" dice={`Quitar una unidad de ${nombre}`} alTocar={() => alCambiar(n - 1)} />
      <Texto
        de="fuerte"
        accessibilityLabel={`${n} de ${nombre}`}
        style={{ minWidth: 34, textAlign: "center", fontVariant: ["tabular-nums"] }}
      >
        {n}
      </Texto>
      <BotonRedondo
        de="mas"
        dice={`Agregar una unidad de ${nombre}`}
        apagado={n >= tope}
        alTocar={() => alCambiar(n + 1)}
      />
    </View>
  );
}
/** Una fila de opciones; se elige una. */
export function Opciones<X extends string>({
  de,
  elegida,
  alElegir,
  corre = false,
  apagadas = [],
}: {
  de: readonly (readonly [X, string])[];
  elegida: NoInfer<X> | "";
  alElegir(x: NoInfer<X>): void;
  /** todas en una línea que se desliza, en vez de partirse en varias */ corre?: boolean;
  apagadas?: readonly NoInfer<X>[];
}) {
  const fila = useRef<ComponentRef<typeof ScrollView>>(null),
    sitio = useRef<Record<string, number>>({});
  // la pueden elegir desde otra pantalla: que quede a la vista
  useEffect(() => {
    const x = sitio.current[elegida];
    if (x !== undefined) fila.current?.scrollTo({ x: Math.max(0, x - espacio.xxl), animated: false });
  }, [elegida]);
  const L = de.map(([x, nombre]) => {
    const si = x === elegida,
      no = apagadas.includes(x);
    return (
      <Pressable
        key={x}
        accessibilityRole="radio"
        accessibilityState={{ checked: si, disabled: no }}
        disabled={no}
        onPress={() => alElegir(x)}
        onLayout={(e) => (sitio.current[x] = e.nativeEvent.layout.x)}
        style={({ pressed }) => ({
          minHeight: 44,
          justifyContent: "center",
          paddingHorizontal: espacio.md + 2,
          borderRadius: canto.sm,
          borderWidth: 1.5,
          borderColor: si ? color.tinta : color.linea,
          backgroundColor: si ? color.tinta : pressed ? color.panel : color.blanco,
          opacity: no ? 0.4 : 1,
        })}
      >
        <Texto de="menor" tinta={si ? "blanco" : "tinta"}>
          {nombre}
        </Texto>
      </Pressable>
    );
  });
  return corre ? (
    <ScrollView
      ref={fila}
      horizontal
      showsHorizontalScrollIndicator={false}
      keyboardShouldPersistTaps="handled"
      style={{ flexGrow: 0 }}
      contentContainerStyle={{ gap: espacio.sm, paddingHorizontal: espacio.lg, paddingVertical: espacio.md }}
    >
      {L}
    </ScrollView>
  ) : (
    <View accessibilityRole="radiogroup" style={{ flexDirection: "row", flexWrap: "wrap", gap: espacio.sm }}>
      {L}
    </View>
  );
}
export function Buscador({ valor, alEscribir }: { valor: string; alEscribir(t: string): void }) {
  return (
    <View
      style={{
        flexDirection: "row",
        alignItems: "center",
        gap: espacio.sm,
        minHeight: DEDO,
        paddingLeft: espacio.md,
        borderRadius: canto.sm,
        backgroundColor: color.blanco,
      }}
    >
      <Icono de="buscar" t={20} tinta="tinta2" />
      <TextInput
        value={valor}
        onChangeText={alEscribir}
        placeholder="Buscar una pieza"
        placeholderTextColor={color.tinta2}
        accessibilityLabel="Buscar una pieza"
        autoCorrect={false}
        returnKeyType="search"
        style={[letra.cuerpo, { flex: 1, height: DEDO, color: color.tinta, paddingVertical: 0, lineHeight: undefined }]}
      />
      {/* su sitio queda reservado: cuando el campo cambiaba de tamaño al escribir, Android no dibujaba el texto */}
      <View style={{ width: DEDO, height: DEDO }}>
        {valor !== "" && (
          <Pressable
            accessibilityRole="button"
            accessibilityLabel="Borrar la búsqueda"
            onPress={() => alEscribir("")}
            style={{ flex: 1, alignItems: "center", justifyContent: "center" }}
          >
            <Icono de="cerrar" t={18} tinta="tinta2" />
          </Pressable>
        )}
      </View>
    </View>
  );
}
export const Linea = ({ de = color.linea }: { de?: ColorValue }) => <View style={{ height: 1, backgroundColor: de }} />;
export function Nada({ children }: { children: string }) {
  return (
    <Texto tinta="tinta2" style={{ padding: espacio.lg }}>
      {children}
    </Texto>
  );
}
/** Lo que no se pudo hacer, y por qué. El lector de pantalla lo dice en cuanto aparece. */
export function Falta({ children }: { children: string }) {
  if (!children) return null;
  return (
    <View accessibilityLiveRegion="polite" style={{ flexDirection: "row", gap: espacio.sm }}>
      <Icono de="alerta" t={20} tinta="error" />
      <Texto de="menor" tinta="error" style={{ flex: 1 }}>
        {children}
      </Texto>
    </View>
  );
}
/** Siempre oscuro sobre blanco: al revés, muchos celulares no lo leen. */
export function DibujoQr({ texto, nombre }: { texto: string; nombre: string }) {
  const q = useMemo(() => qr(texto, 4), [texto]);
  return (
    <View accessible accessibilityRole="image" accessibilityLabel={nombre} style={{ flex: 1 }}>
      <Svg viewBox={`0 0 ${q.n} ${q.n}`} width="100%" height="100%">
        <Path d={q.trazo} fill={color.tinta} />
      </Svg>
    </View>
  );
}
