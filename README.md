# PortafolioWeb

Mi portafolio personal. Minimalista: blanco y negro, un solo acento rojo y animaciones hechas con CSS y un poco de TypeScript.

La web tiene 5 páginas:

- `/` – mi retrato hecho de puntos que, al bajar, pasan de ruido a patrones, modelo y un cerebro 3D
- `/stack` – mis herramientas en una esfera 3D que se gira y se atraviesa al bajar
- `/proyectos` – Rikuy, detección de fraude, con una escena 3D (three.js) de monedas que pasan por un arco y la sospechosa sale en rojo, y ReclamaYa en un mapa interactivo del Perú (límites de Natural Earth, dominio público)
- `/trayectoria` – estudios y experiencia
- `/contacto` – correo, LinkedIn, GitHub y WhatsApp. El botón del CV no abre nada hasta poner su ruta en `links.cv` (`src/lib/content.ts`)

Está en español e inglés (las páginas en inglés viven en `/en`) y tiene modo claro y oscuro.

## Con qué está hecho

- Astro 7 (sitio estático, sin framework en el navegador)
- TypeScript
- Tailwind CSS 4
- View Transitions y animaciones de scroll nativas del navegador

## Correrlo en local

Necesitas Node 22 o superior.

```bash
npm install
npm run dev
```

Y abres http://localhost:4321.

Para generar la versión de producción:

```bash
npm run build
npm run preview
```

## Dónde está cada cosa

- `src/pages/[...slug].astro` → genera todas las rutas en ES y EN
- `src/views/` → el contenido de cada página
- `src/components/` → cabecera, pie y piezas compartidas
- `src/lib/points.ts` → la animación de puntos de la portada (el cerebro está en `brain.ts`)
- `src/lib/classify.ts` → las reglas de clasificación de la demo de ReclamaYa
- `src/lib/coins.ts` → la escena 3D de Rikuy
- `src/styles/global.css` → colores de los dos temas y animaciones globales
- `src/lib/content.ts` → todos los textos en ES/EN, links y datos de los proyectos. Si quiero cambiar algo del contenido normalmente es aquí.
- `src/assets/` → mi foto y el logo de la UPC, optimizados al compilar
- `public/images/` → las imágenes originales

## Cosas que quiero agregar después

- Subirlo a Vercel con un dominio propio
- Agregar más proyectos conforme los vaya haciendo

## Licencia

MIT, revisa el archivo [LICENSE](LICENSE). Si te sirve algo del código, úsalo tranquilo. Eso sí, la foto y mis datos personales no.
