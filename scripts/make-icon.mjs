/** Dibuja el ícono de la pestaña: C y A con formas macizas, en blanco y negro. Uso: node scripts/make-icon.mjs */
import { writeFileSync } from "node:fs";
import sharp from "sharp";

const mark = "M30 9A23 23 0 0 0 30 55V42A10 10 0 0 1 30 22ZM46 9L59 55H33Z";
const icon = (radius, style = "") => `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64">${style}
  <rect width="64" height="64" rx="${radius}" fill="#000"/>
  <path d="${mark}" fill="#fff"/>
</svg>
`;
// En pestañas oscuras se invierte para que no se pierda
writeFileSync("public/icon.svg", icon(8, "\n  <style>@media (prefers-color-scheme: dark) { rect { fill: #fff } path { fill: #000 } }</style>"));
await sharp(Buffer.from(icon(8)), { density: 300 }).resize(192).png().toFile("public/icon.png");
await sharp(Buffer.from(icon(0)), { density: 300 }).resize(180).png().toFile("public/apple-icon.png");
