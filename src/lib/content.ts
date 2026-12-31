export type Lang = "es" | "en";

export const links = {
  email: "droupandres@gmail.com",
  phone: "+51 946 335 410",
  whatsapp: "https://wa.me/51946335410",
  linkedin: "https://www.linkedin.com/in/andresinfantass/",
  github: "https://github.com/andresklve",
  /** Cuando exista: dejar el PDF en `public/` y poner aquí su ruta, por ejemplo "/cv.pdf". */
  cv: "",
};

export const routes = [
  { id: "home", es: "/", en: "/en" },
  { id: "projects", es: "/proyectos", en: "/en/projects" },
  { id: "stack", es: "/stack", en: "/en/stack" },
  { id: "journey", es: "/trayectoria", en: "/en/journey" },
  { id: "contact", es: "/contacto", en: "/en/contact" },
] as const;
export type RouteId = (typeof routes)[number]["id"];

export const pathFor = (id: RouteId, lang: Lang) => routes.find((r) => r.id === id)![lang];

export const stack = [
  { key: "ml", items: ["Scikit-learn", "XGBoost"] },
  { key: "dl", items: ["PyTorch"] },
  { key: "genai", items: ["LLMs", "RAG", "Embeddings"] },
  { key: "data", items: ["Pandas", "NumPy"] },
  { key: "mlops", items: ["MLflow", "Docker"] },
  { key: "languages", items: ["Python", "Java", "SQL"] },
  { key: "integrations", items: ["FastAPI", "REST"] },
  { key: "databases", items: ["PostgreSQL", "pgvector"] },
  { key: "versioning", items: ["Git", "GitHub"] },
] as const;

export const rikuy = {
  name: "Rikuy",
  made: [
    { key: "models", items: [{ logo: "XGBoost" }, { logo: "PyTorch" }, { logo: "Scikit-learn" }] },
    { key: "data", items: [{ logo: "Python" }, { logo: "Pandas" }, { logo: "NumPy" }, { logo: "PostgreSQL" }] },
    { key: "assistant", items: [{ logo: "LLMs", text: "LLM" }, { logo: "RAG" }, { logo: "Embeddings" }, { logo: "pgvector" }] },
    { key: "delivery", items: [{ logo: "FastAPI" }, { logo: "MLflow" }, { logo: "Docker" }, { logo: "GitHub", text: "GitHub Actions" }] },
  ],
} as const;

export const reclamaya = {
  name: "ReclamaYa",
  repo: "https://github.com/andresklve/report-and-be-hear",
  made: [
    { key: "languages", items: ["Java", "TypeScript", "SQL", "HTML", "CSS"] },
    { key: "tools", items: ["Spring Boot", "Angular", "PostgreSQL"] },
    { key: "ai", items: ["Gemini"] },
  ],
} as const;

/** Un reclamo inventado por región para el mapa. La categoría no se escribe aquí: la decide el clasificador. */
export const reports: Record<string, string> = {
  tumbes: "El agua no llega desde el lunes y hay una fuga en la esquina",
  piura: "Un hueco enorme en la pista malogra las llantas de todos",
  lambayeque: "La basura se acumula frente al mercado y nadie la recoge",
  cajamarca: "La vereda está rota y mi abuela casi se cae",
  amazonas: "Todos los postes de la plaza están apagados",
  "la-libertad": "Van dos robos esta semana en la misma cuadra",
  "san-martin": "La calle queda oscura y da miedo volver de noche",
  loreto: "El desagüe se rebalsa cada vez que llueve",
  ancash: "Los baches de la subida ya parecen piscinas",
  huanuco: "Dejaron desmonte en la puerta del colegio",
  ucayali: "El camión de la basura no pasa hace diez días",
  pasco: "Una luminaria parpadea toda la noche en mi ventana",
  junin: "Se rompió la tubería y la calle está inundada",
  callao: "Asaltan a los que esperan el bus en el paradero",
  lima: "Hay un bache enorme y los postes están apagados en la Av. Arequipa 1520, Lince",
  huancavelica: "Falta alumbrado en el camino a la posta",
  "madre-de-dios": "Queman residuos al lado del parque y el olor es terrible",
  ica: "El buzón está colapsado y sale agua sucia",
  ayacucho: "El asfalto se hundió justo en la curva",
  cusco: "Hay ladrones en la bajada, nadie patrulla de noche",
  apurimac: "Un foco quemado dejó a oscuras la escalera",
  puno: "Tiran desperdicios en la orilla y nadie los multa",
  arequipa: "Pavimento levantado en toda la avenida",
  moquegua: "La fuga de la esquina lleva un mes botando agua",
  tacna: "El serenazgo no contesta y la zona está insegura",
};

export const dict = {
  es: {
    nav: { home: "Inicio", stack: "Stack", projects: "Proyectos", journey: "Trayectoria", contact: "Contacto" },
    meta: {
      role: "Machine Learning e IA",
      description: "Estudiante de Ingeniería de Sistemas de Información (UPC), con formación en Inteligencia Artificial. Datos, patrones y modelos predictivos.",
    },
    hero: {
      intro: "Estudiante de 6.º ciclo de Ingeniería de Sistemas de Información (UPC), con formación en Inteligencia Artificial.",
      ctaProjects: "Ver proyectos",
      ctaContact: "Contactar",
      location: "Lima, Perú",
    },
    // La definición de Carlos, partida en los pasos de la animación
    story: [
      { id: "noise", text: "Me enfoco en transformar datos en conocimiento" },
      { id: "patterns", text: "mediante la identificación de patrones" },
      { id: "model", text: "y el desarrollo de modelos predictivos." },
      {
        id: "brain",
        text: "Busco especializarme en Machine Learning e Inteligencia Artificial aplicada,",
        rest: "y aportar creando soluciones que permitan anticipar riesgos, identificar oportunidades y optimizar la toma de decisiones.",
      },
    ],
    draw: {
      title: "Dibuja un número.",
      see: "Veo un",
      maybe: "Creo que es un",
      clear: "Borrar",
      note: "Una red neuronal lo lee mientras lo trazas. Corre en tu navegador y aprendió desde cero, con trazos generados por código.",
      alt: "Cuadro para dibujar un número del 0 al 9. Con el teclado, pulsa el número y se dibuja solo.",
    },
    stack: {
      title: "Mi stack",
      subtitle: "La IA arriba y, debajo, lo que la sostiene. Arrastra para girar; baja para ver cada piso.",
      alt: "Torre de nueve bloques 3D, uno por categoría, con los logos de mis herramientas en cada cara. Se gira arrastrando o con las flechas.",
      basic: "básico",
      rest: "APIs REST",
      categories: {
        languages: "Lenguajes",
        data: "Procesamiento de datos",
        ml: "Machine Learning",
        dl: "Deep Learning",
        genai: "IA Generativa",
        mlops: "MLOps",
        integrations: "Integraciones",
        databases: "Bases de datos",
        versioning: "Control de versiones",
      },
    },
    projects: {
      description: "Proyecto en equipo de la UPC para reportar problemas de tu ciudad y que te hagan caso. Una IA lee cada reclamo, decide de qué se trata y lo pone en el mapa.",
      made: { languages: "Lenguajes", tools: "Herramientas", ai: "IA" },
      studio: "con Google AI Studio",
      repo: "Ver repositorio",
      hint: "Toca una región y cambia su reclamo",
      map: "Mapa del Perú",
      report: "Reclamo de",
      confidence: "de confianza",
      reading: "Leyendo el reclamo…",
      none: "Sin palabras clave: aquí entra la IA",
      note: "Los reclamos son inventados. La lupa muestra lo que hace Google Gemini en la app completa; en esta demo clasifican las reglas de respaldo del proyecto.",
      categories: { roads: "Baches", light: "Alumbrado", waste: "Basura", safety: "Seguridad", water: "Agua y desagüe" },
    },
    rikuy: {
      description: "Plataforma de detección e investigación de fraude en el Perú. Encuentra transacciones sospechosas y explica por qué lo son.",
      made: { models: "Modelos", data: "Datos", assistant: "Asistente", delivery: "Entrega" },
      line: "Aprende lo normal. Por eso ve lo raro.",
      hint: "Arrastra para girar",
      alt: "Red neuronal en 3D que revisa compras. Si no puede reconstruir una, la neurona que falla se enciende en rojo y dice el motivo. Se gira arrastrando o con las flechas.",
      normal: "Normal",
      odd: "Sospechosa",
      also: "También: ReclamaYa",
      note: "La animación es una red neuronal real, pero pequeña: un autoencoder de 8-6-3-6-8 neuronas que corre en tu navegador, entrenado con compras inventadas. No es el modelo de Rikuy.",
      facts: [
        { title: "Dos modelos juntos", text: "Un clasificador XGBoost reconoce fraudes conocidos y un autoencoder en PyTorch detecta anomalías." },
        { title: "Datos desbalanceados", text: "Pipeline que valida y transforma transacciones simuladas. Comparé los modelos por PR-AUC, recall y precisión." },
        { title: "Alertas que se explican", text: "Un asistente LLM con RAG explica cada alerta con valores SHAP y cita políticas y casos similares." },
        { title: "Listo para usarse", text: "API REST con FastAPI, experimentos en MLflow, contenedores Docker, pruebas automatizadas y CI en GitHub Actions." },
      ],
    },
    journey: {
      title: "Estudios y experiencia.",
      present: "actualidad",
      fusion: {
        caption: "Todo junto, en un solo sistema.",
        alt: "Excel, PDF, boletas y los logos de Rust, React, TypeScript, PostgreSQL, Next.js, Docker, Tailwind CSS y DigitalOcean se funden en el sistema de AMSO.",
      },
      upc: {
        message: "feat: Ingeniería de Sistemas de Información",
        org: "Universidad Peruana de Ciencias Aplicadas (UPC) · Lima, Perú",
      },
      hitss: {
        message: "work: Practicante de Inteligencia Artificial",
        org: "Hitss Perú",
      },
      amso: {
        message: "work: Practicante de Sistemas TI",
        org: "Inmobiliaria AMSO S.A.C.",
        bullets: [
          "Hice el sistema con el que AMSO controla la venta y cobranza de sus lotes. Antes llevaban todo en varios Excel; ahora lotes, clientes, contratos y pagos están en un solo lugar.",
          "Desarrollé el módulo de pagos, donde el equipo registra cada cuota, obtiene los datos listos para emitir la boleta en SUNAT y la deja guardada con su comprobante.",
          "Programé en Rust un lector que saca los datos de la boleta desde el PDF o una foto, para que nadie tenga que digitarlos.",
          "Puse el sistema en línea con servidor y dominio propios, y lo dejé con respaldos automáticos. (Docker, DigitalOcean)",
          "Documenté las decisiones de la empresa, para que cualquier trabajador entienda cómo funciona.",
          "Revisé los pagos y boletas antiguos para encontrar errores y corregirlos antes de pasar todo al sistema nuevo.",
        ],
      },
      safeway: {
        message: "work: Stocker en Safeway",
        org: "Safeway · Colorado, USA",
        bullets: [
          "Abastecí y reorganicé una amplia variedad de productos, manteniendo los estándares de presentación, limpieza y orden de la tienda.",
          "Descargué y distribuí mercancía de manera eficiente, agilizando el flujo de inventario del almacén al piso de ventas.",
          "Asistí a los clientes resolviendo sus dudas y guiándolos para asegurar una buena experiencia de compra.",
        ],
      },
    },
    contact: {
      title: "Contacto",
      copy: "Copiar",
      copied: "¡Copiado!",
      email: "Correo",
      globe: "Arrastra el planeta para girarlo",
      cv: "Descargar CV",
      soon: "Muy pronto",
    },
    ui: { theme: "Cambiar entre modo claro y oscuro", menu: "Abrir menú", close: "Cerrar", skip: "Saltar al contenido", language: "Idioma" },
    footer: "Diseñado y construido por Carlos Andres Infantas Galindo",
    nextPage: "Siguiente",
  },
  en: {
    nav: { home: "Home", stack: "Stack", projects: "Projects", journey: "Journey", contact: "Contact" },
    meta: {
      role: "Machine Learning and AI",
      description: "Information Systems Engineering student (UPC) with training in Artificial Intelligence. Data, patterns and predictive models.",
    },
    hero: {
      intro: "Sixth-semester Information Systems Engineering student (UPC), with training in Artificial Intelligence.",
      ctaProjects: "View projects",
      ctaContact: "Get in touch",
      location: "Lima, Peru",
    },
    story: [
      { id: "noise", text: "I focus on turning data into knowledge" },
      { id: "patterns", text: "by identifying patterns" },
      { id: "model", text: "and developing predictive models." },
      {
        id: "brain",
        text: "I want to specialize in Machine Learning and applied Artificial Intelligence,",
        rest: "and contribute solutions that help anticipate risks, spot opportunities and make better decisions.",
      },
    ],
    draw: {
      title: "Draw a number.",
      see: "I see a",
      maybe: "I think it's a",
      clear: "Clear",
      note: "A neural network reads it as you draw. It runs in your browser and learned from scratch, on strokes generated by code.",
      alt: "Box for drawing a number from 0 to 9. With a keyboard, press the number and it draws itself.",
    },
    stack: {
      title: "My stack",
      subtitle: "AI on top and, below, what holds it up. Drag to spin; scroll to see each floor.",
      alt: "Tower of nine 3D blocks, one per category, with my tools' logos on every side. Drag or use the arrow keys to spin.",
      basic: "basic",
      rest: "REST APIs",
      categories: {
        languages: "Languages",
        data: "Data processing",
        ml: "Machine Learning",
        dl: "Deep Learning",
        genai: "Generative AI",
        mlops: "MLOps",
        integrations: "Integrations",
        databases: "Databases",
        versioning: "Version control",
      },
    },
    projects: {
      description: "A UPC team project for reporting problems in your city and actually being heard. An AI reads each report, works out what it is about and puts it on the map.",
      made: { languages: "Languages", tools: "Tools", ai: "AI" },
      studio: "with Google AI Studio",
      repo: "View repository",
      hint: "Tap a region and edit its report, in Spanish",
      map: "Map of Peru",
      report: "Report from",
      confidence: "confidence",
      reading: "Reading the report…",
      none: "No keywords: this is where the AI steps in",
      note: "The reports are made up. The magnifying glass shows what Google Gemini does in the full app; in this demo, the project's fallback rules do the classifying.",
      categories: { roads: "Potholes", light: "Street lighting", waste: "Waste", safety: "Safety", water: "Water and drains" },
    },
    rikuy: {
      description: "A fraud detection and investigation platform for Peru. It finds suspicious transactions and explains why they are suspicious.",
      made: { models: "Models", data: "Data", assistant: "Assistant", delivery: "Delivery" },
      line: "It learns what's normal. So it sees what isn't.",
      hint: "Drag to spin",
      alt: "A 3D neural network checking purchases. When it cannot rebuild one, the neuron that fails lights up in red and gives the reason. Drag or use the arrow keys to spin.",
      normal: "Normal",
      odd: "Suspicious",
      also: "Also: ReclamaYa",
      note: "The animation is a real but small neural network: an autoencoder with 8-6-3-6-8 neurons running in your browser, trained on made-up purchases. It is not Rikuy's model.",
      facts: [
        { title: "Two models together", text: "An XGBoost classifier recognises known fraud and a PyTorch autoencoder picks up anomalies." },
        { title: "Imbalanced data", text: "A pipeline validates and transforms simulated transactions. I compared the models by PR-AUC, recall and precision." },
        { title: "Alerts that explain themselves", text: "An LLM assistant with RAG explains each alert using SHAP values and cites policies and similar cases." },
        { title: "Ready to use", text: "A REST API with FastAPI, experiments in MLflow, Docker containers, automated tests and CI in GitHub Actions." },
      ],
    },
    journey: {
      title: "Education and experience.",
      present: "present",
      fusion: {
        caption: "All together, in a single system.",
        alt: "Spreadsheets, PDFs, receipts and the logos of Rust, React, TypeScript, PostgreSQL, Next.js, Docker, Tailwind CSS and DigitalOcean melt into the AMSO system.",
      },
      upc: {
        message: "feat: Information Systems Engineering",
        org: "Universidad Peruana de Ciencias Aplicadas (UPC) · Lima, Peru",
      },
      hitss: {
        message: "work: Artificial Intelligence Intern",
        org: "Hitss Perú",
      },
      amso: {
        message: "work: IT Systems Intern",
        org: "Inmobiliaria AMSO S.A.C.",
        bullets: [
          "Built the system AMSO uses to manage the sale and collection of its land lots. Everything used to live in several Excel files; now lots, clients, contracts and payments are in one place.",
          "Developed the payments module, where the team records each installment, gets the data ready to issue the receipt in SUNAT and stores it with its proof of payment.",
          "Wrote a reader in Rust that extracts receipt data from a PDF or a photo, so nobody has to type it in.",
          "Put the system online with its own server and domain, and set up automatic backups. (Docker, DigitalOcean)",
          "Documented the company's decisions so any employee can understand how it works.",
          "Reviewed old payments and receipts to find and fix errors before moving everything to the new system.",
        ],
      },
      safeway: {
        message: "work: Stocker at Safeway",
        org: "Safeway · Colorado, USA",
        bullets: [
          "Stocked and reorganized a wide range of products, keeping the store's presentation, cleanliness and order standards.",
          "Unloaded and distributed merchandise efficiently, speeding up inventory flow from the warehouse to the sales floor.",
          "Helped customers with their questions and guided them to products to ensure a great shopping experience.",
        ],
      },
    },
    contact: {
      title: "Contact",
      copy: "Copy",
      copied: "Copied!",
      email: "Email",
      globe: "Drag the planet to spin it",
      cv: "Download CV",
      soon: "Coming soon",
    },
    ui: { theme: "Switch between light and dark mode", menu: "Open menu", close: "Close", skip: "Skip to content", language: "Language" },
    footer: "Designed and built by Carlos Andres Infantas Galindo",
    nextPage: "Next",
  },
};

export type Dict = (typeof dict)["es"];
