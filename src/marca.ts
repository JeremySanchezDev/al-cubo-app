/** La marca de Al Cubo, con los trazos de la web: un cubo de tres caras y su exponente. */
export const CARAS = {
  izquierda: { d: "M5.300 28.500 25 39.800V62L5.300 50.700z", tono: "#ffb81c" },
  derecha: { d: "M29 39.800 48.700 28.500V50.700L29 62z", tono: "#d98c00" },
  arriba: { d: "M27 13.500 46.500 24.750 27 36 7.500 24.750z", tono: "#ffd968" },
} as const;
export type Cara = keyof typeof CARAS;
export const TRES =
  "M52 2 60 2 63 5 63 9 60.900 11.250 63 13.500 63 17.500 60 20.500 52 20.500 52 16.800 58.400 16.800 59.300 15.900 59.300 14 58.400 13.100 54 13.100 54 9.400 58.400 9.400 59.300 8.500 59.300 6.600 58.400 5.700 52 5.700z";
