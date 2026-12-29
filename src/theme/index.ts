/** Los colores y la letra de la tienda en la web: papel blanco, tinta de grafito y el precio sobre amarillo. */
export const color = {
  tinta: "#1d1f23",
  tinta2: "#545a63",
  tinta3: "#33373e",
  senal: "#ffc531",
  senal2: "#f5b617",
  papel: "#f8f9f9",
  panel: "#e8eaec",
  panel2: "#d9dcdf",
  linea: "#d2d5d9",
  borde: "#7a818a",
  bien: "#14713c",
  error: "#c3271b",
  error2: "#fcebe9",
  blanco: "#ffffff",
} as const;
export const espacio = { xs: 4, sm: 8, md: 12, lg: 16, xl: 24, xxl: 40 } as const;
/** Esquinas casi rectas, como las etiquetas de los estantes. */
export const canto = { sm: 4, md: 6, redondo: 999 } as const;
/** Lo mínimo que se acierta con el dedo. */
export const DEDO = 48;

const f = (peso: "Regular" | "Medium" | "Bold" | "ExtraBold"): string => `Archivo-${peso}`;
export const familia = { normal: f("Regular"), media: f("Medium"), fuerte: f("Bold"), titulo: f("ExtraBold") } as const;
export const letra = {
  portada: { fontFamily: familia.titulo, fontSize: 26, lineHeight: 31, letterSpacing: -0.5 },
  titulo: { fontFamily: familia.titulo, fontSize: 19.5, lineHeight: 25, letterSpacing: -0.3 },
  fuerte: { fontFamily: familia.fuerte, fontSize: 16, lineHeight: 21 },
  cuerpo: { fontFamily: familia.normal, fontSize: 16, lineHeight: 23 },
  menor: { fontFamily: familia.media, fontSize: 14, lineHeight: 19 },
} as const;
