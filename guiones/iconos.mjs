// Dibuja los iconos de la app a partir de la marca. Necesita sharp: npm i --no-save sharp && node guiones/iconos.mjs
import { mkdir, readFile } from "node:fs/promises";
import sharp from "sharp";
const marca = await readFile("src/marca.ts", "utf8"),
  caras = [...marca.matchAll(/\{ d: "([^"]+)", tono: "([^"]+)" \}/g)].map((m) => [m[1], m[2]]),
  tres = marca.match(/TRES =\s*"([^"]+)"/)[1],
  // el exponente se sale del cubo por la derecha: se corre todo un poco para que el conjunto quede centrado
  cubo = (exponente, tono) =>
    `<g transform="translate(-2 0)">${caras.map(([d, t]) => `<path d="${d}" fill="${tono ?? t}"/>`).join("")}<path d="${tres}" fill="${exponente}"/></g>`,
  // el dibujo mide 64; margen es cuánto aire lleva a cada lado
  svg = (dentro, margen, fondo) =>
    `<svg xmlns="http://www.w3.org/2000/svg" viewBox="${-margen} ${-margen} ${64 + margen * 2} ${64 + margen * 2}">${fondo ? `<rect x="${-margen}" y="${-margen}" width="200" height="200" fill="${fondo}"/>` : ""}${dentro}</svg>`,
  sale = (nombre, s, lado) =>
    sharp(Buffer.from(s), { density: 1200 }).resize(lado, lado).png().toFile(`assets/iconos/${nombre}.png`);
await mkdir("assets/iconos", { recursive: true });
await Promise.all([
  sale("icono", svg(cubo("#fff"), 13, "#1d1f23"), 1024),
  sale("frente", svg(cubo("#fff"), 28), 1024),
  sale("mono", svg(cubo("#fff", "#fff"), 28), 1024),
  sale("arranque", svg(cubo("#fff"), 2), 512),
  sale("pestana", svg(cubo("#fff"), 5, "#1d1f23"), 48),
]);
