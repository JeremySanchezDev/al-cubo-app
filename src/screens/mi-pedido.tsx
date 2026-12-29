import { useLocalSearchParams, useRouter } from "expo-router";
import { ScrollView, Share, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { enlacePedido } from "@motor/codigo";
import { soles } from "@motor/dinero";
import { aDomicilio, type Estado } from "@motor/ventas/libro";
import { abierta, type Compra } from "@motor/ventas/vitrina";
import { piezasDe } from "@/armado";
import { Boton } from "@/components/boton";
import { Icono } from "@/components/icono";
import { DibujoQr, Foto, Linea, Nada } from "@/components/piezas";
import { Texto } from "@/components/texto";
import { entrarComo } from "@/rol";
import { articulo, TIENDA, useCompras } from "@/tienda";
import { canto, color, espacio } from "@/theme";
import { comoVa } from "@/textos";
import { SERVICIO } from "@/cubo/articulos";
import { mensaje, SIN_DATOS } from "@/cubo/datos/pedido";

const PASOS: readonly Estado[] = ["por-preparar", "lista", "entregada"];
/** Los tres pasos de un pedido, con los que ya pasaron llenos. */
function Pasos({ c }: { c: Compra }) {
  const va = PASOS.indexOf(c.estado);
  return (
    <View style={{ flexDirection: "row", gap: espacio.sm }} accessible accessibilityLabel={comoVa(c)}>
      {["Recibido", "Listo", "Entregado"].map((n, i) => (
        <View key={n} style={{ flex: 1, gap: espacio.xs }}>
          <View
            style={{ height: 8, borderRadius: canto.redondo, backgroundColor: i <= va ? color.tinta : color.linea }}
          />
          <Texto de="menor" tinta={i <= va ? "tinta" : "tinta2"}>
            {n}
          </Texto>
        </View>
      ))}
    </View>
  );
}
/** El pedido como texto, con la dirección: es lo que la tienda necesita para llevarlo, y solo sale de aquí si se envía. */
const enTexto = (c: Compra): string =>
  mensaje(c.numero, piezasDe(c.renglones), {
    ...SIN_DATOS,
    nombre: c.cliente,
    armada: c.renglones.some((r) => r.id === SERVICIO),
    pago: c.pago,
    nota: c.nota ?? "",
    ...(c.destino ? { ...c.destino, entrega: "envio" } : {}),
  });
export function MiPedido() {
  const router = useRouter(),
    { numero, nuevo } = useLocalSearchParams<{ numero: string; nuevo?: string }>(),
    abajo = useSafeAreaInsets().bottom,
    c = useCompras((s) => s.compras.find((x) => x.numero === numero));
  if (!c) return <Nada>Ese pedido no se hizo en este celular.</Nada>;
  const envia = aDomicilio(c),
    espera = abierta(c.estado);
  return (
    <View style={{ flex: 1, backgroundColor: color.papel }}>
      <ScrollView contentContainerStyle={{ gap: espacio.xl, padding: espacio.lg, paddingBottom: espacio.xl }}>
        <View style={{ gap: espacio.lg }}>
          <View
            style={{ flexDirection: "row", alignItems: "center", gap: espacio.md }}
            accessibilityLiveRegion="polite"
          >
            {(nuevo || c.estado !== "por-preparar") && c.estado !== "anulada" && (
              <View style={{ padding: espacio.sm, borderRadius: canto.redondo, backgroundColor: color.tinta }}>
                <Icono de="bien" tinta="blanco" t={26} />
              </View>
            )}
            <Texto de="portada" style={{ flex: 1 }}>
              {nuevo && c.estado === "por-preparar" ? "Pedido hecho" : comoVa(c)}
            </Texto>
          </View>
          {c.estado === "anulada" ? (
            <Texto tinta="tinta2">La tienda anuló este pedido. Si ya habías pagado, habla con ella.</Texto>
          ) : (
            <Pasos c={c} />
          )}
        </View>
        {espera && !envia && (
          <View style={{ alignItems: "center", gap: espacio.md }}>
            <View style={{ width: 230, height: 230, backgroundColor: color.blanco }}>
              <DibujoQr texto={enlacePedido(TIENDA, c.numero)} nombre={`Código del pedido ${c.numero}`} />
            </View>
            <Texto de="titulo" selectable>
              {c.numero}
            </Texto>
            <Texto style={{ textAlign: "center" }}>
              {c.estado === "lista"
                ? "Muestra este código en la caja y llévatelo."
                : "Cuando esté listo te lo decimos aquí. Lo recoges mostrando este código en la caja."}
            </Texto>
          </View>
        )}
        {espera && envia && (
          <View style={{ gap: espacio.md }}>
            <Texto de="titulo" selectable>
              {c.numero}
            </Texto>
            {c.destino && (
              <Texto>
                Te lo llevan a {c.destino.direccion}, {c.destino.distrito}
                {c.destino.referencia ? ` (${c.destino.referencia})` : ""}.
              </Texto>
            )}
            {c.de !== "" && (
              <>
                <Texto tinta="tinta2">
                  Tu dirección no salió de este celular. Envíasela a la tienda para que pueda llevártelo.
                </Texto>
                <Boton
                  texto="Enviar mi dirección"
                  icono="enviar"
                  alTocar={() => void Share.share({ message: enTexto(c) }).catch(() => undefined)}
                />
              </>
            )}
          </View>
        )}
        <Linea />
        <View style={{ gap: espacio.md }}>
          {c.renglones.map((r) => (
            <View key={r.id} style={{ flexDirection: "row", alignItems: "center", gap: espacio.md }}>
              <Foto id={r.id} t={46} />
              <Texto style={{ flex: 1 }}>
                {r.n} × {articulo(r.id).nombre}
              </Texto>
              <Texto style={{ fontVariant: ["tabular-nums"] }}>{soles(r.precio * r.n)}</Texto>
            </View>
          ))}
          {c.envio > 0 && (
            <View style={{ flexDirection: "row", justifyContent: "space-between" }}>
              <Texto>Envío</Texto>
              <Texto style={{ fontVariant: ["tabular-nums"] }}>{soles(c.envio)}</Texto>
            </View>
          )}
          <View style={{ flexDirection: "row", justifyContent: "space-between" }}>
            <Texto de="titulo">Total</Texto>
            <Texto de="titulo" style={{ fontVariant: ["tabular-nums"] }}>
              {soles(c.total)}
            </Texto>
          </View>
          <Texto tinta="tinta2">
            {c.cobrada ? `Pagado con ${c.detalle}` : envia ? "Pagas al recibirlo" : "Pagas al recogerlo"}. De práctica,
            sin cobro.
          </Texto>
        </View>
        {espera && c.de === "" && (
          <>
            <Linea />
            <View style={{ gap: espacio.md }}>
              <Texto tinta="tinta2">
                Compraste en la tienda de este mismo celular. Pásate al otro lado del mostrador para prepararlo tú.
              </Texto>
              <Boton
                texto="Atenderlo como vendedor"
                variante="secundario"
                alTocar={() => {
                  entrarComo("vende");
                  router.push({ pathname: "/entrega/[numero]", params: { numero: c.numero } });
                }}
              />
            </View>
          </>
        )}
      </ScrollView>
      {nuevo && (
        <View
          style={{
            padding: espacio.md,
            paddingBottom: abajo + espacio.md,
            borderTopWidth: 1,
            borderColor: color.linea,
          }}
        >
          <Boton texto="Seguir mirando piezas" variante="secundario" alTocar={() => router.dismissTo("/compra")} />
        </View>
      )}
    </View>
  );
}
