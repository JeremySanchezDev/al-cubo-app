import type { ReactNode } from "react";
import { View } from "react-native";
import Animated, { cubicBezier } from "react-native-reanimated";
import Svg, { Path } from "react-native-svg";
import { type Cara, CARAS, TRES } from "@/marca";
import { color, espacio } from "@/theme";

const ORDEN = ["izquierda", "derecha", "arriba"] as const,
  /** cada cara llega por su eje, como una pieza que encaja */ DESDE: Record<Cara, [x: number, y: number]> = {
    izquierda: [-0.24, 0.14],
    derecha: [0.24, 0.14],
    arriba: [0, -0.28],
  },
  SALE = cubicBezier(0.23, 1, 0.32, 1);

export const Exponente = ({ alto }: { alto: number }) => (
  <Svg viewBox="52 2 11 18.500" width={(alto * 11) / 18.5} height={alto}>
    <Path d={TRES} fill={color.senal} />
  </Svg>
);
export const Cubo = ({ t }: { t: number }) => (
  <Svg viewBox="4 12 46 51" width={(t * 46) / 51} height={t}>
    {ORDEN.map((c) => (
      <Path key={c} d={CARAS[c].d} fill={CARAS[c].tono} />
    ))}
  </Svg>
);
/** Al abrir por primera vez: las tres caras encajan y aparece el exponente. */
export function CuboQueSeArma({ t }: { t: number }) {
  return (
    <View style={{ width: t, height: t }} accessible={false}>
      {ORDEN.map((c, i) => (
        <Animated.View
          key={c}
          style={{
            position: "absolute",
            inset: 0,
            animationName: {
              from: { opacity: 0, transform: [{ translateX: DESDE[c][0] * t }, { translateY: DESDE[c][1] * t }] },
              to: { opacity: 1, transform: [{ translateX: 0 }, { translateY: 0 }] },
            },
            animationDuration: 420,
            animationDelay: 120 + i * 130,
            animationFillMode: "both",
            animationTimingFunction: SALE,
          }}
        >
          <Svg viewBox="0 0 64 64" width={t} height={t}>
            <Path d={CARAS[c].d} fill={CARAS[c].tono} />
          </Svg>
        </Animated.View>
      ))}
      <Animated.View
        style={{
          position: "absolute",
          inset: 0,
          animationName: { from: { opacity: 0 }, to: { opacity: 1 } },
          animationDuration: 200,
          animationDelay: 780,
          animationFillMode: "both",
        }}
      >
        <Svg viewBox="0 0 64 64" width={t} height={t}>
          <Path d={TRES} fill={color.blanco} />
        </Svg>
      </Animated.View>
    </View>
  );
}
/** El título de cada parte va elevado al cubo, como el nombre de la tienda. */
export function AlCubo({ titulo, children }: { titulo: ReactNode; children?: ReactNode }) {
  return (
    <View style={{ flexDirection: "row", alignItems: "center", gap: espacio.md, minHeight: 48 }}>
      <Cubo t={34} />
      <View style={{ flex: 1, flexDirection: "row", gap: 3 }}>
        {titulo}
        <View style={{ paddingTop: 1 }}>
          <Exponente alto={13} />
        </View>
      </View>
      {children}
    </View>
  );
}
