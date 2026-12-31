# Contexto del proyecto

Resumen para retomar el portafolio sin empezar de cero. El README explica qué es y cómo correrlo; aquí están el estado, las decisiones y lo pendiente.

Última actualización: 31 de diciembre de 2026.

## Estado

- Rediseño completo, migrado de Next.js a **Astro 7** (sin React), la versión publicada sale de `main` en https://portafolio-web-ashy-alpha.vercel.app. La versión anterior queda en el historial (commit `2d6e61f`).
- 5 páginas en español e inglés. Siempre abre en negro, sin seguir al sistema; el botón de sol y luna pasa a blanco y se recuerda.
- El 31 de diciembre se hizo la segunda ronda grande: foto en HD con relieve de papel, "Dibuja un número", la red de Rikuy, la lupa de ReclamaYa, la torre del Stack, la fusión de AMSO, el ícono y la imagen al compartir.
- El orden del menú es Proyectos, Stack, Trayectoria y Contacto; Inicio lleva a Proyectos.
- `npm run build` pasa con 0 errores y genera 10 páginas.

## Páginas

| Página | Qué tiene | Archivos principales |
| --- | --- | --- |
| Inicio | Nombre, "Machine Learning e IA", la frase de estudiante y dos enlaces. Retrato que sale de un relieve vivo de papel recortado, como el terreno que recorre un modelo al aprender (rojo de día, violeta a azul de noche); se levanta con el cursor. Al pasar el cursor o tocar, se ve en números, "como lo ve una IA" (sin texto que lo explique). Al bajar, los puntos pasan de ruido a patrones, modelo y cerebro, y termina en "Dibuja un número": el cerebro se vuelve una red neuronal real que lee lo que traces (se dibuja sola hasta que la tocan). | `views/Home.astro`, `lib/points.ts`, `lib/shaders.ts`, `lib/brain.ts`, `lib/digits.ts`, `lib/pad.ts`, `lib/strokes.ts` |
| Stack | Torre de nueve bloques 3D, uno por categoría, con la IA arriba y sus bases abajo. Gira por pisos y se arrastra; al bajar se separa cada piso. | `views/Stack.astro`, `lib/tower.ts`, `components/Logo.astro` |
| Proyectos | Rikuy primero, "detección e investigación de fraude en el Perú": un autoencoder 3D real y pequeño revisa compras; la neurona que falla sale en rojo con el motivo. Debajo, cuatro dibujos animados (`components/Fact.astro`). Después ReclamaYa: una lupa con el logo de Gemini recorre el mapa del Perú, lee cada reclamo y lo clasifica (los pines pasan de gris a color). Se detiene al tocar algo y vuelve a los 12 s. | `views/Rikuy.astro`, `lib/network.ts`, `lib/purchases.ts`, `views/Projects.astro`, `lib/classify.ts` |
| Trayectoria | Estudios y experiencia como ramas de git, con logos. En AMSO, un dibujo pequeño: Excel, PDF, boletas y los logos de las herramientas reales (Rust, React, TypeScript, PostgreSQL, Next.js, Docker, Tailwind, DigitalOcean) se funden como gotas en el logo de AMSO (`components/Fusion.astro`, `lib/fusion.ts`). | `views/Journey.astro` |
| Contacto | Enlaces y un planeta violeta y azul que se arrastra, con Perú en rojo. | `views/Contact.astro`, `lib/globe.ts` |

Los textos, enlaces y datos están en `src/lib/content.ts`.

## Decisiones de diseño

Gusta:
- Minimalista, con color y 3D que se gira arrastrando.
- Escenas que se mueven solas y se entienden sin hacer clic.
- La animación de día y noche, y el cambio de idioma.
- Logos reales de las herramientas.
- Que se note el rol de IA: redes reales que corren en el navegador y que el visitante puede usar, no solo mirar.
- La lupa de Gemini que revisa y clasifica región por región.

Descartado, no volver a proponer:
- Deformar o mover la foto: siempre queda estática.
- El arco con monedas 3D de Rikuy, y el texto "Pasa el cursor: así me ve una IA".
- El fondo de marcos rectangulares repetidos detrás de la foto: se sentía básico.
- La boleta de AMSO que se leía sola: se veía fea. Tampoco los iconos planos cayendo en una caja: feos y con poca animación. Ni el remolino 3D de archivos, ni la máquina de engranajes: lo quiere pequeño.
- La esfera de logos del Stack: no convencía.
- Ícono con degradado morado y azul: parecía hecho por IA. Ahora son una C y una A macizas en blanco y negro (`scripts/make-icon.mjs`).
- Amarillo como color principal, orbes y anillos.
- Paneles técnicos con barras y deslizadores, nubes de puntos dentro de un cubo, y tarjetas con botones de "fraude o normal" para Rikuy.
- Foto o carnet en Contacto, y la frase sobre la zona horaria.
- En la portada, mencionar el puesto en Hitss. La frase que va es: "Estudiante de 6.º ciclo de Ingeniería de Sistemas de Información (UPC), con formación en Inteligencia Artificial."
- PiensaYa y este portafolio como proyectos.
- Contacto es para contactar en general, no solo para buscar trabajo.

## Reglas del contenido

- Rikuy se muestra sin enlace a repositorio ni demo.
- Las compras de Rikuy y los reclamos del mapa son inventados, y la página lo dice.
- La red que se ve en Rikuy no es el modelo de Rikuy, y en el mapa clasifican las reglas de respaldo, no Gemini: las notas de la página lo aclaran y no deben quitarse.
- No inventar métricas: si falta una cifra real, no se pone.

## Detalles técnicos

- La red de Rikuy se entrena con `node scripts/train-autoencoder.mjs`; hay que repetirlo si cambia `encode` en `lib/purchases.ts`. Al agregar compras, el script dice qué veredicto les da.
- La red de los números (400-96-48-10) se entrena con `node scripts/train-digits.mjs` en un minuto, solo con trazos generados. Acertó 97 de 100 dígitos de tipografías que no vio al entrenar; no se ha medido con escritura de personas.
- La imagen al compartir está en `public/og-es.jpg` y `og-en.jpg`. Si cambia el dominio, actualizar `site` en `astro.config.mjs`.
- La foto (`assets/carlos.webp`) se amplió al triple con Real-ESRGAN. El original mide 558×826 y está en el historial.
- No se usa three.js: todas las escenas son WebGL, canvas o CSS propios. Se quitó porque pesaba 138 KB comprimidos solo para Rikuy. Lo compartido está en `lib/gl.ts` (shaders) y `lib/math.ts`.
- Los logos y la foto se sirven reducidos (`getImage`); el celular recibe la foto de 1000 px y la computadora, la de 1674.
- En los `IntersectionObserver` hay que leer la última entrada, no la primera: a veces llegan dos juntas y la escena se quedaba sin arrancar.
- Todo respeta `prefers-reduced-motion` y tiene alternativa si no hay JavaScript.
- En vertical, Inicio pone la figura arriba y la frase abajo; en horizontal, van lado a lado.
- Si el servidor de desarrollo muestra estilos viejos después de cambios grandes, reiniciarlo: `npx astro dev stop` y `npm run dev`.

## Publicación

Cada push a `main` se publica solo en Vercel. `vercel.json` le indica que es Astro, porque el proyecto se creó allí como Next.js y sin eso falla.

## Pendiente

- [ ] Foto original en alta calidad: la actual está ampliada desde una pequeña.
- [ ] Probar "Dibuja un número" con la letra de varias personas.
- [ ] CV: poner el PDF en `public/` y su ruta en `links.cv` (por ejemplo `"/cv.pdf"`). Mientras tanto el botón dice "Muy pronto" y no abre nada.
- [ ] Cifras reales de Rikuy: cantidad de transacciones, PR-AUC, recall y precisión.
- [ ] Detalle de lo que se hace en Hitss.
- [ ] Probar en un celular real, Safari y Firefox. Hasta ahora solo se probó en Chrome, simulando celulares.
