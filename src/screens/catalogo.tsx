import { Image } from "expo-image";
import { useRouter } from "expo-router";
import { useDeferredValue } from "react";
import { FlatList, Pressable, useWindowDimensions, View } from "react-native";
import { cuantos, soles, unidades } from "@motor/dinero";
import { buscar } from "@motor/ventas/resumen";
import { choca, equipoDe } from "@/armado";
import { buscarPiezas, useBusqueda } from "@/busqueda";
import { Boton } from "@/components/boton";
import { Cabeza } from "@/components/cabeza";
import { Cubo } from "@/components/cubo";
import { Icono } from "@/components/icono";
import { BotonRedondo, Buscador, Cantidad, Contacto, Nada, Opciones, Quedan } from "@/components/piezas";
import { Texto } from "@/components/texto";
import { agregar, llevar, useCarrito } from "@/compra";
import { type Categoria, CATEGORIAS, ORDEN, type Producto, PRODUCTOS } from "@/cubo/datos/productos";
import { FOTOS } from "@/cubo/fotos";
import { articulo, useHay } from "@/tienda";
import { canto, color, espacio } from "@/theme";

const TIPOS: readonly (readonly [Categoria | "todas", string])[] = [
  ["todas", "Todas"],
  ...ORDEN.map((c) => [c, CATEGORIAS[c].nombre] as const),
];

/** Como la etiqueta del estante: la foto, el nombre, el precio y si va con lo que ya se lleva. */
function Tarjeta({ p, ancho, no }: { p: Producto; ancho: number; /** por qué no encaja */ no: string | null }) {
  const router = useRouter(),
    lleva = useCarrito((s) => cuantos(s.lineas, p.id)),
    quedan = useHay(p.id);
  return (
    <View
      style={{
        width: ancho,
        borderRadius: canto.sm,
        overflow: "hidden",
        backgroundColor: color.blanco,
        borderWidth: 1.5,
        borderColor: lleva ? color.tinta : color.linea,
      }}
    >
      <Pressable
        accessibilityRole="button"
        accessibilityLabel={`Ver ${p.nombre}, ${soles(p.precio)}${no ? `. No encaja: ${no}` : ""}`}
        onPress={() => router.push({ pathname: "/pieza/[id]", params: { id: p.id } })}
        style={({ pressed }) => ({ flexGrow: 1, opacity: pressed ? 0.7 : quedan ? 1 : 0.6 })}
      >
        <View style={{ padding: espacio.sm, backgroundColor: color.panel }}>
          <Image source={FOTOS[p.id]} style={{ height: ancho * 0.68 }} contentFit="contain" accessible={false} />
        </View>
        {lleva > 0 && <Contacto />}
        <View style={{ gap: 2, padding: espacio.md, paddingBottom: 0 }}>
          <Texto de="fuerte">{p.nombre}</Texto>
          {no && !lleva ? (
            <View style={{ flexDirection: "row", gap: espacio.xs }}>
              <Icono de="alerta" t={17} tinta="error" />
              <Texto de="menor" tinta="error" style={{ flex: 1 }}>
                No encaja: {no}
              </Texto>
            </View>
          ) : (
            <Quedan id={p.id} />
          )}
        </View>
      </Pressable>
      <View
        style={{
          minHeight: 60,
          flexDirection: "row",
          alignItems: "center",
          justifyContent: "space-between",
          paddingLeft: lleva ? espacio.sm : espacio.md,
          paddingRight: espacio.sm,
        }}
      >
        {lleva ? (
          <Cantidad id={p.id} n={lleva} tope={quedan} alCambiar={(n) => llevar(p.id, n)} />
        ) : (
          <>
            <Texto de="titulo" style={{ fontVariant: ["tabular-nums"] }}>
              {soles(p.precio)}
            </Texto>
            <BotonRedondo de="mas" dice={`Agregar ${p.nombre}`} apagado={!quedan} alTocar={() => agregar(p.id)} />
          </>
        )}
      </View>
    </View>
  );
}
/** Para quien no sabe por dónde empezar. */
function Ayuda() {
  const router = useRouter();
  return (
    <Pressable
      accessibilityRole="button"
      onPress={() => router.push("/armar")}
      style={({ pressed }) => ({
        flexDirection: "row",
        alignItems: "center",
        gap: espacio.md,
        marginHorizontal: espacio.lg,
        padding: espacio.md,
        borderRadius: canto.sm,
        backgroundColor: pressed ? color.tinta3 : color.tinta,
      })}
    >
      <Cubo t={38} />
      <View style={{ flex: 1 }}>
        <Texto de="fuerte" tinta="blanco">
          Ayúdame a armar una PC
        </Texto>
        <Texto de="menor" tinta="panel2">
          Di para qué la quieres y cuánto gastar
        </Texto>
      </View>
      <Icono de="sigue" t={18} tinta="blanco" />
    </Pressable>
  );
}
function SoloEncajan({ si }: { si: boolean }) {
  return (
    <Pressable
      accessibilityRole="checkbox"
      accessibilityState={{ checked: si }}
      onPress={() => buscarPiezas({ encajan: !si })}
      style={({ pressed }) => ({
        minHeight: 44,
        flexDirection: "row",
        alignItems: "center",
        gap: espacio.sm,
        marginHorizontal: espacio.lg,
        opacity: pressed ? 0.6 : 1,
      })}
    >
      <View
        style={{
          width: 24,
          height: 24,
          alignItems: "center",
          justifyContent: "center",
          borderRadius: canto.sm,
          borderWidth: 1.5,
          borderColor: si ? color.tinta : color.borde,
          backgroundColor: si ? color.tinta : color.blanco,
        }}
      >
        {si && <Icono de="bien" t={18} tinta="senal" />}
      </View>
      <Texto style={{ flex: 1 }}>Solo lo que encaja con lo que llevo</Texto>
    </Pressable>
  );
}
export function Catalogo() {
  const router = useRouter(),
    { texto, categoria, encajan } = useBusqueda(),
    busca = useDeferredValue(texto),
    { width } = useWindowDimensions(),
    columnas = Math.max(2, Math.floor(width / 190)),
    ancho = Math.floor((width - espacio.lg * 2 - espacio.md * (columnas - 1)) / columnas),
    lineas = useCarrito((s) => s.lineas),
    n = unidades(lineas),
    E = equipoDe(lineas),
    filtra = encajan && E.length > 0,
    // al buscar se mira todo: nadie recuerda en qué grupo estaba
    van = busca || !categoria ? PRODUCTOS : PRODUCTOS.filter((p) => p.categoria === categoria),
    hallados = new Set(
      buscar(
        van.map((p) => articulo(p.id)),
        busca,
      ).map((a) => a.id),
    ),
    L = van
      .filter((p) => hallados.has(p.id))
      .map((p) => ({ p, no: cuantos(lineas, p.id) ? null : choca(p, E) }))
      .filter((x) => !filtra || !x.no);
  return (
    <View style={{ flex: 1, backgroundColor: color.papel }}>
      <Cabeza titulo="Piezas">
        <Buscador valor={texto} alEscribir={(t) => buscarPiezas({ texto: t })} />
      </Cabeza>
      <FlatList
        key={columnas}
        data={L}
        numColumns={columnas}
        keyExtractor={(x) => x.p.id}
        renderItem={({ item }) => <Tarjeta p={item.p} no={item.no} ancho={ancho} />}
        columnWrapperStyle={{ gap: espacio.md, paddingHorizontal: espacio.lg, alignItems: "stretch" }}
        contentContainerStyle={{ gap: espacio.md, paddingBottom: espacio.lg }}
        keyboardShouldPersistTaps="handled"
        keyboardDismissMode="on-drag"
        ListHeaderComponent={
          <View style={{ paddingTop: busca ? espacio.md : 0 }}>
            {!busca && (
              <Opciones
                corre
                de={TIPOS}
                elegida={categoria ?? "todas"}
                alElegir={(x) => buscarPiezas({ categoria: x === "todas" ? null : x })}
              />
            )}
            {E.length ? <SoloEncajan si={encajan} /> : !busca && !categoria && <Ayuda />}
          </View>
        }
        ListEmptyComponent={
          <Nada>
            {busca
              ? `No hay piezas con «${busca}»${filtra ? " que encajen con lo que llevas" : ""}. Prueba con otra palabra.`
              : "Ninguna de estas encaja con lo que llevas. Quita la marca de arriba para ver por qué."}
          </Nada>
        }
      />
      <View
        style={{
          flexDirection: "row",
          gap: espacio.sm,
          padding: espacio.md,
          borderTopWidth: 1,
          borderColor: color.linea,
        }}
      >
        <Boton
          texto={n ? "Escanear" : "Escanear una pieza"}
          icono="escanear"
          variante="senal"
          alTocar={() => router.push({ pathname: "/escanear", params: { para: "mirar" } })}
          style={{ flex: 1 }}
        />
        {n > 0 && <Boton texto="Ver mi pedido" alTocar={() => router.navigate("/compra/pedido")} style={{ flex: 1 }} />}
      </View>
    </View>
  );
}
