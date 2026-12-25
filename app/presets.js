/* AFR-MIND · cerebros precargados.
   AFR_DEFAULT_PRESET es el que se abre sin parámetros; otro se elige con ?preset=<clave>.
   Un preset es de solo lectura: el visitante explora el cerebro, no puede añadir ni borrar notas.

   areas      grupos de conocimientos. «lobulo» es su sitio en la vista Cerebro.
   conceptos  por área, 'Nombre|alias|alias'. Los alias sirven para leer notas y ofertas de empleo.
   etapas     tramos de la vista Tiempo.
   notas      [texto, etapa]. Etapa null: la nota resume conocimientos y no fecha nada.
   enlaces    dónde se puede probar cada proyecto. */
window.AFR_DEFAULT_PRESET = 'cv';
window.AFR_PRESETS = {
  cv: {
    label: 'Pedro Gómez · CV',
    banner: 'Una red neuronal entrenada en tu navegador con mis dos CV y mis proyectos.',
    tag: 'CV',
    focus: 'Java',
    picks: ['Java', 'IA agéntica', 'Playwright', 'React', 'AF Studio', 'CaseFlow'],
    areas: [
      { id: 'backend', nombre: 'Backend y datos SQL', color: '#5b9dff', lobulo: 'frontal' },
      { id: 'frontend', nombre: 'Frontend y 3D', color: '#ffd24a', lobulo: 'occipital' },
      { id: 'pruebas', nombre: 'Pruebas y monitorización', color: '#4fd6a0', lobulo: 'cerebelo' },
      { id: 'cloud', nombre: 'Cloud y DevOps', color: '#ff9a4d', lobulo: 'parietal' },
      { id: 'agentes', nombre: 'IA agéntica', color: '#ff6b61', lobulo: 'prefrontal' },
      { id: 'ml', nombre: 'Datos y Machine Learning', color: '#b48cff', lobulo: 'parietal-inferior' },
      { id: 'audio', nombre: 'Audio y música', color: '#ff7fc4', lobulo: 'temporal' },
      { id: 'proyectos', nombre: 'Proyectos', color: '#f4f4f1', lobulo: 'nucleo' },
      { id: 'perfil', nombre: 'Trayectoria y perfil', color: '#9fb0b8', lobulo: 'limbico' }
    ],
    conceptos: {
      backend: ['Java|Java 8|Java 11|Java 17|Java 21', 'Spring Boot|SpringBoot', 'Spring Security', 'Spring Data JPA|JPA', 'Hibernate', 'Spring Cloud Gateway', 'APIs REST|API REST|REST API|REST APIs|RESTful|REST', 'Microservicios|microservices|microservicio', 'Arquitectura hexagonal|hexagonal|puertos y adaptadores|ports and adapters|clean architecture', 'OpenAPI|Swagger', 'Maven', 'SOLID', 'Clean code|código limpio', 'PHP|PHP 8', 'Python|Python 3', 'JWT', 'SQL', 'PostgreSQL|Postgres', 'MySQL', 'MariaDB', 'MongoDB|NoSQL', 'Flyway', 'SQLite', 'Drizzle', 'Patrón Saga|saga', 'Circuit breaker', 'Idempotencia|idempotency', 'Outbox transaccional|transactional outbox', 'Doble partida', 'Dead-Letter Queue|DLQ', 'SSE|Server-Sent Events', 'WebSocket|WebSockets', 'SHA-256', 'HMAC', 'Concurrencia|concurrency', 'Sockets', 'Rust', 'Node.js|NodeJS|Node', 'C#', 'WinForms', 'API de Windows|Windows API|Win32'],
      frontend: ['React|React 19|ReactJS|React.js', 'TypeScript', 'JavaScript|ES6', 'HTML|HTML5', 'CSS|CSS3', 'Tailwind|Tailwind CSS|TailwindCSS', 'Vite', 'Three.js|ThreeJS', 'WebGL', 'Rapier', 'Canvas', 'Web Workers', 'WebAssembly|WASM', 'TeaVM', 'WebView2', 'Electron', 'Tauri', 'Físicas propias', 'Animación procedural', 'Accesibilidad|accessibility|WCAG|a11y', 'Diseño responsive|responsive'],
      pruebas: ['QA Automation|automatización de pruebas|test automation', 'Selenium|Selenium WebDriver', 'Playwright', 'Navegaciones sintéticas|navegación sintética|synthetic monitoring|monitorización sintética', 'Pruebas end-to-end|end-to-end|E2E', 'Pruebas unitarias|unit testing|unit tests|tests unitarios', 'Pytest', 'Vitest', 'JUnit|JUnit 5', 'Mockito', 'jqwik', 'ArchUnit', 'Testcontainers', 'PHPUnit', 'PHPStan', 'Postman|API testing', 'XPath', 'Splunk', 'IBM ITM|ITM', 'Observabilidad|observability', 'Análisis de incidencias|incidencias|troubleshooting'],
      cloud: ['Docker|Docker Compose|contenedores', 'Git', 'GitHub', 'GitLab', 'GitHub Actions', 'CI/CD|integración continua|continuous integration', 'Linux', 'Bash|shell scripting', 'Cloudflare Workers|Cloudflare|serverless', 'Cloudflare Containers', 'Durable Objects', 'D1', 'R2', 'Cloudflare Pages', 'AWS|Amazon Web Services', 'WiX', 'Resend', 'Turnstile'],
      agentes: ['IA agéntica|agentes de IA|AI agents|agentic|agentes', 'Claude Code|Claude', 'Codex', 'OpenCode', 'Antigravity', 'OpenClaw', 'Subagentes|subagente|subagents', 'Skills', 'Hooks', 'MCP|Model Context Protocol', 'Prompt engineering|prompting|prompts', 'Orquestador|orquestación|orchestration', 'CLAUDE.md', 'Revisión de código|code review', 'Revisión de seguridad'],
      ml: ['Machine Learning|aprendizaje automático', 'Deep Learning|aprendizaje profundo', 'TensorFlow', 'Keras', 'Scikit-learn|sklearn', 'Pandas', 'NumPy', 'SciPy', 'PySpark|Spark', 'Pipelines ETL|ETL', 'Big Data', 'Redes neuronales|red neuronal|neural networks', 'Backpropagation', 'Embeddings', 'Interpretabilidad', 'Monte Carlo', 'VaR', 'Expected Shortfall', 'Auditoría de sesgos'],
      audio: ['Web Audio', 'MIDI', 'Mezcla', 'Mastering', 'Grabación', 'FL Studio', 'Pro Tools', 'Logic Pro', 'Sonido en directo', 'FFT', 'Blender'],
      proyectos: ['PayAF', 'BookAF', 'SagaAF', 'RiesgoAF', 'AF Studio', 'Consigna', 'Biblioteca Estación Diseño|Biblioteca', 'Leads', 'PERA ERP', 'Poda', 'RIPCLOUD', 'FinanX', 'AFORO', 'LibretAF', 'MealsAF', 'AFR-MIND', 'AFR · Claude Skills', 'Neon Gambit', 'EscapAF', 'Protocolo: Polo Norte', 'Ráfaga 3D', 'Ímpetu', 'ORBIS', 'ORBIS 2', 'Tune?', 'CaseFlow', 'Cuadro', 'Caudal', 'Publicador', 'CobrAF', 'LODO', 'Alhambra', 'Vértigo', 'GSMFair', 'TrackMix', 'Historia de la Moda', 'AfroPX Music', 'SCORM a PDF', 'Horizonte'],
      perfil: ['Estación Diseño', 'Kyndryl', 'El Corte Inglés', 'DAM', 'MEDAC', 'UCAM', 'Curva Polar', 'AFRX Studios', 'Docente de IA|docencia de IA', 'E-learning', 'SCORM', 'Veri*Factu', 'Equipo ágil|ágil|ágiles|agile|scrum', 'Inglés|English', 'Francés', 'Granada', 'Remoto|remote|teletrabajo', 'Comunicación|comunicarse', 'Liderazgo', 'Trabajo en equipo|teamwork', 'Ajedrez']
    },
    etapas: [
      { anio: '2019', nombre: 'Estudio de grabación' },
      { anio: '2023', nombre: 'DAM y máster' },
      { anio: '2025', nombre: 'Kyndryl' },
      { anio: '2026', nombre: 'Estación Diseño' },
      { anio: 'Hoy', nombre: 'Últimos meses de 2026' }
    ],
    enlaces: {
      'PayAF': '/proyecto/PayAF', 'BookAF': '/proyecto/bookaf', 'SagaAF': '/proyecto/sagaaf', 'RiesgoAF': '/proyecto/riesgoaf',
      'AF Studio': '/proyecto/af-studio', 'Consigna': '/proyecto/consigna', 'Biblioteca Estación Diseño': 'https://biblioteca.estaciondiseno.es',
      'PERA ERP': '/proyecto/pera-erp', 'Poda': '/proyecto/poda', 'RIPCLOUD': '/proyecto/ripcloud', 'FinanX': '/proyecto/FinanX',
      'AFORO': '/proyecto/aforo', 'LibretAF': '/proyecto/libretaf', 'MealsAF': '/proyecto/mealsaf', 'Neon Gambit': '/proyecto/neon-gambit',
      'EscapAF': '/proyecto/escapaf', 'Protocolo: Polo Norte': '/proyecto/protocolo-polo-norte', 'Ráfaga 3D': '/proyecto/rafaga',
      'Ímpetu': '/proyecto/impetu', 'ORBIS 2': '/proyecto/orbis-2', 'SCORM a PDF': '/proyecto/scorm-pdf', 'Horizonte': '/proyecto/horizonte',
      'Historia de la Moda': 'https://historiadelamoda.net', 'AfroPX Music': 'https://afropxmusic.com',
      'ORBIS': 'https://github.com/CODIGOAFRX/ORBIS', 'GSMFair': 'https://github.com/CODIGOAFRX/sesgo_framework',
      'TrackMix': 'https://github.com/CODIGOAFRX/TrackMix', 'AFR · Claude Skills': '/proyecto/skills/',
      'AFR-MIND': 'https://github.com/CODIGOAFRX/AFR-Mind',
      'CaseFlow': '/proyecto/caseflow/', 'Cuadro': '/proyecto/cuadro/', 'Caudal': '/proyecto/caudal/', 'Publicador': '/proyecto/publicador/',
      'CobrAF': '/proyecto/cobraf/', 'LODO': '/proyecto/lodo/', 'Alhambra': '/proyecto/alhambra/', 'Vértigo': '/proyecto/vertigo/'
    },
    notas: [
      /* 2019 · audio */
      ['AFRX Studios: mi estudio de grabación, con grabación, mezcla y mastering de música urbana', 0],
      ['Grabación, mezcla y mastering con FL Studio, Logic Pro y Pro Tools', 0],
      ['Sonido en directo: mesas de mezcla, escenarios y microfonía', 0],
      ['Curva Polar, en Granada: técnico superior en sonido, con grabación, mezcla y sonido en directo', 0],
      /* 2023 · formación */
      ['DAM en MEDAC, en Granada, con el mejor expediente académico de la promoción: Java, SQL, JavaScript, HTML y CSS', 1],
      ['Máster en Big Data e IA en la UCAM: Python, Machine Learning, Deep Learning y pipelines ETL', 1],
      ['Machine Learning y Deep Learning con Scikit-learn, TensorFlow y Keras', 1],
      ['Big Data y ciencia de datos con Pandas, NumPy, SciPy y PySpark', 1],
      ['Bases de datos relacionales con SQL y MySQL, y MongoDB para documentos', 1],
      /* 2025 · Kyndryl y primeros proyectos */
      ['En Kyndryl creé navegaciones sintéticas con Python y Selenium para El Corte Inglés', 2],
      ['Navegaciones sintéticas end-to-end que reproducen recorridos de usuario, con localizadores XPath', 2],
      ['Kyndryl: monitorización con Splunk e IBM ITM y análisis de incidencias para reducir falsos positivos', 2],
      ['Kyndryl: equipo ágil con Git y GitLab', 2],
      ['ORBIS: visualización 3D de audio en tiempo real con Python, NumPy, SciPy, FFT, sockets y Blender', 2],
      ['GSMFair: auditoría de sesgos en modelos de selección con Python, Pandas, NumPy y Scikit-learn', 2],
      ['TrackMix: API REST de analítica musical con Java, Spring Boot, Spring Data JPA, Hibernate, Maven y OpenAPI', 2],
      /* 2026 · Estación Diseño y productos */
      ['En Estación Diseño desarrollo y mantengo la Biblioteca Estación Diseño y Leads, en producción', 3],
      ['Biblioteca Estación Diseño: catálogo y reservas con PHP, MariaDB, JWT, Docker, React, Vite y Tailwind', 3],
      ['Leads: CRM comercial con PHP por capas, MariaDB, JWT, React, Vite, PHPUnit y PHPStan, 283 pruebas', 3],
      ['Leads y la Biblioteca pasan sus pruebas en GitHub Actions, con CI/CD', 3],
      ['Docente de IA en máster en Estación Diseño: IA aplicada al branding', 3],
      ['E-learning en Estación Diseño: contenidos SCORM y soporte de las plataformas', 3],
      ['SCORM a PDF: conversor de cursos SCORM con TypeScript y Vite', 3],
      ['Liderazgo y comunicación en Estación Diseño: explico temas técnicos a personas no técnicas', 3],
      ['Historia de la Moda: plataforma full-stack con React, TypeScript, Cloudflare Workers, D1 y Drizzle, y cursos SCORM', 3],
      ['AfroPX Music: reservas y panel privado con TypeScript, Cloudflare Pages, D1, Resend y Turnstile', 3],
      ['PERA ERP: microservicios con Java, Spring Boot, Spring Cloud Gateway, Spring Security y JWT', 3],
      ['PERA ERP: una base PostgreSQL por servicio, Flyway, JUnit, React y Vitest, con 764 pruebas', 3],
      ['PERA ERP: Veri*Factu propio, con cada registro encadenado con SHA-256', 3],
      ['FinanX: finanzas personales con React, TypeScript, Cloudflare Workers, D1, Vitest y Playwright', 3],
      ['FinanX se publica con GitHub Actions: pruebas, migraciones de D1 y CI/CD', 3],
      ['AFORO: concurrencia real, reservas del mismo asiento con Java, Spring Boot y PostgreSQL', 3],
      ['AFORO en producción con React, TypeScript, Cloudflare Workers y D1', 3],
      ['ORBIS 2: la esfera de ORBIS en el navegador con React, TypeScript, Three.js, Web Audio y Vite', 3],
      ['Tune?: tonalidad y tempo de una canción con WebAssembly, Web Audio, Web Workers y React', 3],
      ['Tune? nace del estudio: la tonalidad y el tempo que necesito antes de grabar en FL Studio', 3],
      ['AFR-MIND: red neuronal propia en JavaScript con backpropagation, embeddings e interpretabilidad', 3],
      ['AFR-MIND se dibuja con WebGL y Canvas y aprende en Web Workers', 3],
      /* últimos meses de 2026 */
      ['PayAF: enrutador de pagos con arquitectura hexagonal en Java, Spring Boot, PostgreSQL y Flyway, 488 pruebas', 4],
      ['PayAF: failover entre pasarelas con circuit breaker, idempotencia, outbox transaccional y webhooks firmados con HMAC', 4],
      ['BookAF: motor de órdenes bursátiles con arquitectura hexagonal, Java, Spring Boot y PostgreSQL, 305 pruebas', 4],
      ['BookAF: circuit breaker, doble partida encadenada con SHA-256, SSE y WebSocket', 4],
      ['SagaAF: patrón Saga que coordina cinco microservicios y compensa en orden inverso, con Dead-Letter Queue', 4],
      ['SagaAF: arquitectura hexagonal con Java, Spring Boot, PostgreSQL, Flyway y SSE, 360 pruebas', 4],
      ['PayAF, BookAF y SagaAF se prueban con JUnit, ArchUnit, jqwik y Testcontainers', 4],
      ['PayAF, BookAF y SagaAF corren en Cloudflare Containers con Docker', 4],
      ['RiesgoAF: 50.000 escenarios de Monte Carlo para calcular el VaR y el Expected Shortfall de una cartera', 4],
      ['RiesgoAF: el mismo motor Java en Spring Boot y, compilado con TeaVM, en Web Workers del navegador', 4],
      ['AF Studio: estudio de grabación y mezcla para Windows con C#, WinForms, WebView2 y JavaScript', 4],
      ['AF Studio: efectos en Rust compilado a WebAssembly, Web Audio, MIDI y atajos de FL Studio', 4],
      ['AF Studio se instala con WiX', 4],
      ['Consigna: textos y archivos entre dispositivos con Cloudflare Workers, Durable Objects, SQLite y WebSocket', 4],
      ['LibretAF: tareas y notas con Cloudflare Workers, D1, Durable Objects y WebSocket', 4],
      ['LibretAF y MealsAF: agentes de IA con credenciales limitadas me preparan la agenda, el menú y la compra', 4],
      ['MealsAF: el menú y la compra de la semana con JavaScript, Cloudflare Workers y D1', 4],
      ['RIPCLOUD: mi nube de música con TypeScript, Cloudflare Workers, D1 y R2', 4],
      ['Poda: gestor de almacenamiento para Windows en Python, 926.000 archivos en 17 segundos', 4],
      ['Neon Gambit: ajedrez en primera persona contra Stockfish con TypeScript, Three.js y WebAssembly', 4],
      ['EscapAF: escape room de terror en 3D con JavaScript, Three.js y Web Audio', 4],
      ['Protocolo: Polo Norte, un escape room en el navegador con JavaScript, CSS y Web Audio', 4],
      ['Ráfaga 3D: motocross con físicas propias, Three.js y Web Audio', 4],
      ['Ímpetu: parkour en 3D con animación procedural, Three.js y Web Audio', 4],
      ['Horizonte: un agujero negro dibujado en directo con WebGL', 4],
      ['CaseFlow: una oficina en 3D donde agentes de IA atienden los casos de una tienda, con Rust, SQLite y Three.js', 4],
      ['CaseFlow: el agente decide y el servidor en Rust manda, con herramientas por MCP y cada movimiento en directo por SSE', 4],
      ['CaseFlow lo construyeron un orquestador y dos subagentes: uno para el servidor y otro para las pruebas', 4],
      ['Cuadro: aplicación en Rust con la API de Windows que dibuja qué servicios corren en el PC y levanta un proyecto con un botón', 4],
      ['Cuadro ve también los contenedores de Docker y los repositorios de Git, con interfaz en JavaScript', 4],
      ['Caudal: límites y tokens de Claude Code, Codex y Antigravity por proyecto, con Node.js, Electron, SQLite y Canvas', 4],
      ['Publicador: con Rust, Tauri y TypeScript, publica un proyecto con un botón, del repositorio en GitHub a la demo en Cloudflare Workers', 4],
      ['CobrAF: clientes, trabajos y cobros con JavaScript, Cloudflare Workers, D1, Durable Objects y SQLite', 4],
      ['LODO: carreras todoterreno en 3D con Three.js, choques con Rapier en WebAssembly, vehículos hechos en Blender y Web Audio', 4],
      ['Alhambra: un día en los palacios de Granada en ocho escenas de WebGL movidas por el scroll, en Cloudflare Workers', 4],
      ['Vértigo: juego en un único HTML con JavaScript y WebGL, probado con Node.js y Playwright', 4],
      ['IA agéntica a diario con Claude Code, Codex, OpenCode, Antigravity y OpenClaw', 4],
      ['Orquestador que planifica, subagente que implementa y tester que escribe pruebas unitarias, de integración y end-to-end', 4],
      ['Arnés de cada proyecto en Claude Code: CLAUDE.md, subagentes, hooks, skills y servidores MCP', 4],
      ['AFR · Claude Skills: mantengo un catálogo de 108 skills de web y backend para Claude Code', 4],
      ['Prompt engineering y subagentes con revisión de código, revisión de seguridad y Playwright antes de dar nada por bueno', 4],
      /* resúmenes del CV, sin fecha */
      ['Backend con Java, Spring Boot, Spring Security, Spring Data JPA, Hibernate y Spring Cloud Gateway', null],
      ['APIs REST, microservicios y arquitectura hexagonal con OpenAPI, Maven, SOLID y clean code', null],
      ['Bases de datos: PostgreSQL, MySQL, MariaDB, Flyway, SQL y MongoDB', null],
      ['Pruebas con JUnit, Mockito, jqwik, ArchUnit, Testcontainers, Playwright, Vitest, Pytest, Selenium y Postman', null],
      ['QA Automation con Python: Selenium, Playwright, Pytest y pruebas end-to-end de flujos web', null],
      ['Observabilidad y monitorización con Splunk, IBM ITM, Linux y Bash', null],
      ['DevOps con Docker, Git, GitHub, GitHub Actions, CI/CD, Linux y Bash', null],
      ['Cloud con Cloudflare Workers, Cloudflare Containers, Durable Objects, D1, R2 y AWS básico', null],
      ['Frontend con React, TypeScript, JavaScript, HTML, CSS y Tailwind', null],
      ['Accesibilidad y diseño responsive en cada web, con HTML y CSS', null],
      ['Datos y ML: Pandas, NumPy, SciPy, Scikit-learn, TensorFlow y pipelines ETL', null],
      ['Inglés B2, preparando el C1, y francés básico', null],
      ['Granada, presencial o remoto', null],
      ['Trabajo en equipo y comunicación: feedback con empatía y diálogo para resolver desacuerdos técnicos', null],
      ['Ajedrez a diario de forma autodidacta', null]
    ],
    /* Lo que una oferta puede pedir y no está en el CV. El segundo valor es lo más cercano que sí está. */
    ajenos: {
      'Kubernetes|K8s': 'Docker', 'Angular': 'React', 'Vue|Vue.js': 'React', 'Svelte': 'React', 'Next.js|NextJS': 'React', 'NestJS': 'TypeScript', 'Express': 'JavaScript', 'GraphQL': 'APIs REST',
      'Kafka': 'Outbox transaccional', 'RabbitMQ': 'Dead-Letter Queue', 'Redis': null, 'Azure': 'Cloudflare Workers', 'GCP|Google Cloud': 'Cloudflare Workers', 'Terraform': null, 'Ansible': 'Bash', 'Jenkins': 'GitHub Actions',
      'Cypress': 'Playwright', 'Appium': 'Selenium', 'Cucumber|Gherkin': 'Pruebas end-to-end', 'JMeter': null, 'Jest': 'Vitest', 'Robot Framework': 'Pytest', 'TestNG': 'JUnit', '.NET|ASP.NET': 'C#', 'Go|Golang': null, 'Ruby|Rails': null, 'Laravel': 'PHP', 'Symfony': 'PHP',
      'Django': 'Python', 'Flask': 'Python', 'FastAPI': 'Python', 'Kotlin': 'Java', 'Scala': 'Java', 'Quarkus': 'Spring Boot', 'Gradle': 'Maven', 'Swift': null, 'Oracle|PL/SQL': 'SQL', 'SQL Server|T-SQL': 'SQL', 'Elasticsearch|ELK': 'Splunk',
      'Grafana': 'Splunk', 'Prometheus': 'Splunk', 'Datadog': 'Splunk', 'Dynatrace': 'Splunk', 'SonarQube': 'PHPStan', 'Jira': 'Equipo ágil', 'Power BI': 'Pandas', 'Tableau': 'Pandas', 'PyTorch': 'TensorFlow', 'LangChain': 'IA agéntica', 'RAG': 'Embeddings', 'Airflow': 'Pipelines ETL', 'Hadoop': 'PySpark', 'SAP': null, 'Salesforce': null, 'C++': 'C#', 'Bootstrap': 'Tailwind', 'Sass|SCSS': 'CSS', 'jQuery': 'JavaScript', 'Webpack': 'Vite', 'React Native': 'React', 'Flutter': null
    }
  }
};
