/* AFR-MIND · cerebros precargados.
   AFR_DEFAULT_PRESET es el que se abre sin parámetros; otro se elige con ?preset=<clave>.
   Un preset es de solo lectura: el visitante explora el cerebro, no puede añadir ni borrar notas. */
window.AFR_DEFAULT_PRESET = 'cv';
window.AFR_PRESETS = {
  cv: {
    label: 'Pedro Gómez · CV',
    banner: 'Este es mi cerebro: una red neuronal entrenada con mis dos CV. Pulsa una tecnología o busca un concepto y verás con qué lo relaciona y dónde lo he usado.',
    tag: 'CV',
    focus: 'java',
    picks: ['Java', 'Python', 'Playwright', 'React', 'Cloudflare Workers', 'IA agéntica', 'PostgreSQL', 'Docker'],
    notes: [
      'Desarrollador backend con Java y "Spring Boot", orientado a "APIs REST", SQL y arquitecturas modulares',
      'Python para "QA Automation" con Selenium, Playwright, Pytest y pruebas "end-to-end"',
      'En Kyndryl creé "navegaciones sintéticas" con Python y Selenium para "El Corte Inglés"',
      'Monitorización con Splunk e "IBM ITM" a gran escala en Kyndryl',
      'En "Estación Diseño" desarrollo y mantengo la "Biblioteca Estación Diseño", en producción',
      '"Biblioteca Estación Diseño": PHP, MariaDB, JWT, Docker, React y Tailwind, con más de 1.100 registros',
      '"SCORM a PDF": conversor de cursos con TypeScript, Playwright y auditoría en Python',
      'FinanX: finanzas personales con React, TypeScript, "Cloudflare Workers", "D1", Vitest y Playwright',
      'FinanX despliega con "GitHub Actions": pruebas, migraciones de "D1" y "CI/CD"',
      'AFORO: reservas de concierto con Java, "Spring Boot", PostgreSQL, JUnit y Docker',
      'AFORO controla la concurrencia con transacciones y bloqueo de filas en PostgreSQL',
      'AFORO también funciona sobre "Cloudflare Workers" y "D1" con React y TypeScript',
      '"PERA ERP": microservicios con Java, "Spring Boot", "Spring Cloud Gateway", "Spring Security" y JWT',
      '"PERA ERP" con PostgreSQL, Flyway, JUnit, Docker y OpenAPI',
      '"Historia de la Moda": plataforma full-stack con React, TypeScript, "Cloudflare Workers", "D1" y Drizzle',
      '"AfroPX Music": reservas y panel privado con TypeScript, "Cloudflare Pages", "D1", Resend y Turnstile',
      'ORBIS: visualización 3D en tiempo real con Python, NumPy, SciPy, sockets y Blender',
      '"ORBIS 2": versión web con React, TypeScript y "Three.js"',
      'GSMFair: auditoría de sesgos en modelos con Python, Pandas, NumPy y "Scikit-learn"',
      'TrackMix: "APIs REST" con Java, "Spring Boot", "Spring Data JPA", Hibernate y OpenAPI',
      'Máster en "Big Data" e IA: "Machine Learning", "Deep Learning", TensorFlow, Keras y pipelines ETL',
      'Ciencia de datos con Pandas, NumPy, SciPy, PySpark y "Scikit-learn"',
      'DAM en MEDAC con el mejor expediente académico de la promoción',
      '"IA agéntica": desarrollo con "Claude Code", Codex y OpenCode, con revisión, tests y Git',
      'Docente de IA en máster en "Estación Diseño"',
      'DevOps con Docker, Git, GitHub, "GitHub Actions", Linux, Bash y Cloudflare',
      'Testing con JUnit, Mockito, Playwright, Vitest, Pytest, Selenium y Postman',
      'Frontend con React, TypeScript, JavaScript, HTML, CSS y Tailwind',
      'Bases de datos: PostgreSQL, MySQL, MariaDB, MongoDB, Flyway y SQL',
      'AFR-MIND: red neuronal propia en JavaScript con backpropagation, embeddings e interpretabilidad',
      'Disponible en Granada, presencial o remoto'
    ]
  }
};
