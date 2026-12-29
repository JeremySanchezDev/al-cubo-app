import { color, familia } from "@/theme";

/** Las pestañas de los dos roles se ven igual. */
export const PESTANAS = {
  labelVisibilityMode: "labeled",
  backgroundColor: color.blanco,
  tintColor: color.tinta,
  indicatorColor: color.senal,
  rippleColor: color.panel,
  badgeBackgroundColor: color.tinta,
  labelStyle: {
    default: { fontFamily: familia.media, color: color.tinta2 },
    selected: { fontFamily: familia.fuerte, color: color.tinta },
  },
  iconColor: { default: color.tinta2, selected: color.tinta },
} as const;
