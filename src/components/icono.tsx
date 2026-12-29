import type { ReactNode } from "react";
import { View } from "react-native";
import Svg, { Path } from "react-native-svg";
import type { Categoria } from "@/cubo/datos/productos";
import { color } from "@/theme";

/** Los mismos dibujos de línea de la web, para que app y tienda hablen igual. */
const TRAZOS = {
  buscar: "M10.500 4.500a6 6 0 1 0 0 12 6 6 0 0 0 0-12zM15 15l5 5",
  mas: "M12 5.500v13M5.500 12h13",
  menos: "M5.500 12h13",
  cerrar: "M6 6l12 12M18 6L6 18",
  alerta: "M12 4.500l8.500 15h-17zM12 10.500v4M12 17h.100",
  bien: "M5 12.700l4.600 4.500L19 7.500",
  sigue: "M9.500 5.500L16 12l-6.500 6.500",
  enviar: "M12 15V4M7.500 8L12 3.800 16.500 8M5 13v6.500h14V13",
  qr: "M4.500 4.500h5.500v5.500H4.500zM14 4.500h5.500v5.500H14zM4.500 14h5.500v5.500H4.500zM14 14h2v2h-2zM19.500 14v2.500M14 19.500h2.500M19.500 19.500h-.100",
  escanear: "M4 8.500V4h4.500M15.500 4H20v4.500M20 15.500V20h-4.500M8.500 20H4v-4.500M4.500 12h15",
  luz: "M9 3.500h6l-1 6h3.500L10 20.500l1.500-8H8z",
  equipos: "M3.500 5h12v8.500h-12zM7 17h5M9.500 13.500V17M17 9.500h4v10h-4zM19 17.200h.100",
  persona:
    "M12 4.200a3.800 3.800 0 1 0 0 7.600 3.800 3.800 0 0 0 0-7.600zM4.800 20c.500-4 3.300-6 7.200-6s6.700 2 7.200 6",
  canasta: "M3.500 10h17l-1.800 9.500H5.300zM8 10l3-5.500M16 10l-3-5.500M9.500 13.500v2.500M14.500 13.500v2.500",
  caja: "M4 10h16v9.500H4zM6.500 10l1.500-5.500h8L17.500 10M8 14h.100M12 14h.100M16 14h.100M10 17h4",
} as const;
export type NombreIcono = keyof typeof TRAZOS;

export function Icono({ de, t = 22, tinta = "tinta" }: { de: NombreIcono; t?: number; tinta?: keyof typeof color }) {
  return (
    <Dibujo t={t} tinta={color[tinta]}>
      <Path d={TRAZOS[de]} />
    </Dibujo>
  );
}
function Dibujo({ t, tinta, children }: { t: number; tinta: string; children: ReactNode }) {
  return (
    <View accessibilityElementsHidden importantForAccessibility="no-hide-descendants">
      <Svg viewBox="0 0 24 24" width={t} height={t} fill="none" stroke={tinta} strokeWidth={1.9} strokeLinejoin="miter">
        {children}
      </Svg>
    </View>
  );
}
/** Los tipos de pieza, con los mismos dibujos de la web. */
const TIPOS: Record<Categoria, readonly { d: string; lleno?: true; fino?: true }[]> = {
  cpu: [
    { d: "M6.500 6.500h11v11h-11z" },
    {
      d: "M9.300 6.500V3M14.700 6.500V3M9.300 21v-3.500M14.700 21v-3.500M6.500 9.300H3M6.500 14.700H3M21 9.300h-3.500M21 14.700h-3.500",
    },
    { d: "M9 9h3.200L9 12.200z", lleno: true },
  ],
  placa: [{ d: "M4 3.500h16v17H4z" }, { d: "M7.500 7h5v5h-5zM15.300 6.500V13M17.700 6.500V13M7 16.800h10" }],
  ram: [
    { d: "M2.500 7.500h19v6.300H20v2.700H4v-2.700H2.500z" },
    { d: "M6.200 10h2.300v2.300H6.200zM10.900 10h2.300v2.300h-2.300zM15.600 10h2.300v2.300h-2.300z", fino: true },
  ],
  frio: [
    { d: "M3.500 3.500h17v17h-17z" },
    { d: "M12 10.200a1.800 1.800 0 1 0 0 3.600 1.800 1.800 0 0 0 0-3.600z" },
    {
      d: "M12 10.200c-.6-2 .2-3.600 2.200-3.900M13.800 12c2-.6 3.600.2 3.900 2.200M12 13.800c.6 2-.2 3.600-2.200 3.900M10.200 12c-2 .6-3.600-.2-3.900-2.200",
    },
  ],
  gpu: [
    { d: "M3 4.500v15M3 7h18v9.500H3" },
    {
      d: "M8.700 9.200a2.500 2.500 0 1 0 0 5 2.500 2.500 0 0 0 0-5zM15.700 9.200a2.500 2.500 0 1 0 0 5 2.500 2.500 0 0 0 0-5z",
    },
    { d: "M7 16.500v2.300h7v-2.300" },
  ],
  disco: [{ d: "M2.500 8h19v8h-19z" }, { d: "M6 10.700h4v2.600H6zM12.500 10.700h4v2.600h-4zM19 8v8", fino: true }],
  fuente: [{ d: "M3 5.500h18v13H3z" }, { d: "M13.200 7.700l-3.900 5h3l-1.500 3.700 4-5h-3z", lleno: true }],
  gabinete: [
    { d: "M6 3h12v18H6z" },
    { d: "M9 6.700h6M9 9.700h6M12 14.600a1.700 1.700 0 1 0 0 3.400 1.700 1.700 0 0 0 0-3.400z" },
  ],
};
export function Tipo({ de, t = 22, tinta = "tinta" }: { de: Categoria; t?: number; tinta?: keyof typeof color }) {
  return (
    <Dibujo t={t} tinta={color[tinta]}>
      {TIPOS[de].map((x) => (
        <Path
          key={x.d}
          d={x.d}
          {...(x.lleno ? { fill: color[tinta], stroke: "none" } : {})}
          {...(x.fino ? { strokeWidth: 1.5 } : {})}
        />
      ))}
    </Dibujo>
  );
}
