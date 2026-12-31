# Contexto del proyecto

Resumen para retomar el portafolio sin empezar de cero. El README explica qué es y cómo correrlo; aquí están el estado, las decisiones y lo pendiente.

Última actualización: 31 de diciembre de 2026.

## Estado

- Rediseño completo, migrado de Next.js a **Astro 7** (sin React), publicado desde `main` en https://portafolio-web-ashy-alpha.vercel.app. La versión anterior queda en el historial (commit `2d6e61f`).
- 5 páginas en español e inglés, con modo claro y oscuro.
- `npm run build` pasa con 0 errores y genera 10 páginas.

## Páginas

| Página | Qué tiene | Archivos principales |
| --- | --- | --- |
| Inicio | Retrato que sale de un cuadro 3D (rojo de día, violeta a azul de noche). Al pasar el cursor o tocar, se ve "como lo ve una IA". Al bajar, los puntos pasan de ruido a patrones, modelo y cerebro. | `views/Home.astro`, `lib/points.ts`, `lib/shaders.ts`, `lib/brain.ts` |
| Stack | Esfera de logos que se arrastra; al bajar se entra en ella. | `views/Stack.astro`, `lib/orbit.ts`, `components/Logo.astro` |
| Proyectos | Rikuy primero: monedas 3D que pasan por un arco y la sospechosa sale en rojo. Después ReclamaYa, con el mapa del Perú. | `views/Rikuy.astro`, `lib/coins.ts`, `views/Projects.astro`, `lib/classify.ts` |
| Trayectoria | Estudios y experiencia como ramas de git, con logos. | `views/Journey.astro` |
| Contacto | Enlaces y un planeta que se arrastra. | `views/Contact.astro`, `lib/globe.ts` |

Los textos, enlaces y datos están en `src/lib/content.ts`.

## Decisiones de diseño

Gusta:
- Minimalista, con color y 3D que se gira arrastrando.
- Escenas que se mueven solas y se entienden sin hacer clic.
- La animación de día y noche, y el cambio de idioma.
- Logos reales de las herramientas.

Descartado, no volver a proponer:
- Deformar o mover la foto: siempre queda estática.
- Amarillo como color principal, orbes y anillos.
- Paneles técnicos con barras y deslizadores, nubes de puntos dentro de un cubo, y tarjetas con botones de "fraude o normal" para Rikuy.
- Foto o carnet en Contacto, y la frase sobre la zona horaria.
- PiensaYa y este portafolio como proyectos.
- Contacto es para contactar en general, no solo para buscar trabajo.

## Reglas del contenido

- Rikuy se muestra sin enlace a repositorio ni demo.
- Las compras de Rikuy y los reclamos del mapa son inventados, y la página lo dice.
- No inventar métricas: si falta una cifra real, no se pone.

## Detalles técnicos

- three.js solo se usa en Rikuy y se carga aparte (unos 586 KB sin comprimir). El aviso de Vite por el tamaño es por eso.
- Todo respeta `prefers-reduced-motion` y tiene alternativa si no hay JavaScript.
- En vertical, Inicio pone la figura arriba y la frase abajo; en horizontal, van lado a lado.
- Si el servidor de desarrollo muestra estilos viejos después de cambios grandes, reiniciarlo: `npx astro dev stop` y `npm run dev`.

## Publicación

Cada push a `main` se publica solo en Vercel. `vercel.json` le indica que es Astro, porque el proyecto se creó allí como Next.js y sin eso falla.

## Pendiente

- [ ] CV: poner el PDF en `public/` y su ruta en `links.cv` (por ejemplo `"/cv.pdf"`). Mientras tanto el botón dice "Muy pronto" y no abre nada.
- [ ] Cifras reales de Rikuy: cantidad de transacciones, PR-AUC, recall y precisión.
- [ ] Detalle de lo que se hace en Hitss.
- [ ] Probar en un celular real, Safari y Firefox. Hasta ahora solo se probó en Chrome, simulando celulares.
