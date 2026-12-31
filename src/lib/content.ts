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
  { id: "stack", es: "/stack", en: "/en/stack" },
  { id: "projects", es: "/proyectos", en: "/en/projects" },
  { id: "journey", es: "/trayectoria", en: "/en/journey" },
  { id: "contact", es: "/contacto", en: "/en/contact" },
] as const;
export type RouteId = (typeof routes)[number]["id"];

export const pathFor = (id: RouteId, lang: Lang) => routes.find((r) => r.id === id)![lang];

export const stack = [
  { key: "languages", items: ["Python", "Java", "SQL"] },
  { key: "data", items: ["Pandas", "NumPy"] },
  { key: "ml", items: ["Scikit-learn", "XGBoost"] },
  { key: "dl", items: ["PyTorch"] },
  { key: "genai", items: ["LLMs", "RAG", "Embeddings"] },
  { key: "mlops", items: ["MLflow", "Docker"] },
  { key: "integrations", items: ["FastAPI", "REST"] },
  { key: "databases", items: ["PostgreSQL", "pgvector"] },
  { key: "versioning", items: ["Git", "GitHub"] },
] as const;

/** Herramientas que trabajan juntas: son las líneas que las conectan en la esfera. */
export const flows = [
  { color: "accent", items: ["SQL", "Python", "Pandas", "NumPy", "Scikit-learn", "XGBoost"] },
  { color: "blue", items: ["Python", "Embeddings", "PostgreSQL", "pgvector", "RAG", "LLMs"] },
  { color: "green", items: ["Git", "GitHub", "MLflow", "FastAPI", "REST", "Docker"] },
  { color: "violet", items: ["Python", "NumPy", "PyTorch"] },
  { color: "amber", items: ["Java", "REST", "PostgreSQL"] },
] as const;

/** Compras inventadas que detecta la escena de Rikuy. */
export const alerts = [
  { es: { what: "S/ 5,200 en Miami", why: "3 a. m. y lejos de casa" }, en: { what: "S/ 5,200 in Miami", why: "3 a.m. and far from home" } },
  { es: { what: "S/ 9,800 en Tokio", why: "Monto muy alto" }, en: { what: "S/ 9,800 in Tokyo", why: "Very high amount" } },
  { es: { what: "S/ 950 en Bogotá", why: "Hora inusual" }, en: { what: "S/ 950 in Bogotá", why: "Unusual time" } },
  { es: { what: "S/ 7,400 en Madrid", why: "Lejos de casa" }, en: { what: "S/ 7,400 in Madrid", why: "Far from home" } },
];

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
      lens: "Pasa el cursor: así me ve una IA",
      lensTouch: "Toca mi foto: así me ve una IA",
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
    stack: {
      title: "Mi stack",
      subtitle: "Arrastra la esfera para girarla. Baja para entrar en ella.",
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
      none: "Sin palabras clave: aquí entra la IA",
      note: "Los reclamos son inventados. Esta demo clasifica con las reglas de respaldo del proyecto; la app completa usa Google Gemini.",
      categories: { roads: "Baches", light: "Alumbrado", waste: "Basura", safety: "Seguridad", water: "Agua y desagüe" },
    },
    rikuy: {
      description: "Plataforma de detección e investigación de fraude. Encuentra transacciones sospechosas y explica por qué lo son.",
      made: { models: "Modelos", data: "Datos", assistant: "Asistente", delivery: "Entrega" },
      line: "Todas parecen iguales. Rikuy ve la que no lo es.",
      hint: "Arrastra para girar",
      alt: "Monedas que ruedan por un arco. Las normales siguen su camino y la sospechosa se levanta en rojo. Se gira arrastrando o con las flechas.",
      also: "También: ReclamaYa",
      note: "Las compras de la animación son inventadas.",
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
      lens: "Hover over me: this is how an AI sees me",
      lensTouch: "Tap my photo: this is how an AI sees me",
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
    stack: {
      title: "My stack",
      subtitle: "Drag the sphere to spin it. Scroll to go inside.",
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
      none: "No keywords: this is where the AI steps in",
      note: "The reports are made up. This demo classifies with the project's fallback rules; the full app uses Google Gemini.",
      categories: { roads: "Potholes", light: "Street lighting", waste: "Waste", safety: "Safety", water: "Water and drains" },
    },
    rikuy: {
      description: "A fraud detection and investigation platform. It finds suspicious transactions and explains why they are suspicious.",
      made: { models: "Models", data: "Data", assistant: "Assistant", delivery: "Delivery" },
      line: "They all look the same. Rikuy sees the one that isn't.",
      hint: "Drag to spin",
      alt: "Coins rolling through an arch. Normal ones keep going and the suspicious one rises in red. Drag or use the arrow keys to spin.",
      also: "Also: ReclamaYa",
      note: "The purchases in the animation are made up.",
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
