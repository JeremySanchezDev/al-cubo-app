import { useFonts } from "expo-font";
export const useFuentes = (): boolean =>
  useFonts({
    "Archivo-Regular": require("@/assets/fonts/Archivo-Regular.ttf"),
    "Archivo-Medium": require("@/assets/fonts/Archivo-Medium.ttf"),
    "Archivo-Bold": require("@/assets/fonts/Archivo-Bold.ttf"),
    "Archivo-ExtraBold": require("@/assets/fonts/Archivo-ExtraBold.ttf"),
  })[0];
