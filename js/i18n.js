// Bilingual content (EN/ES). Values may contain HTML since some strings wrap
// nested markup (badges, emoji spans, links) - safe here because every value
// is authored by us, never user input.
const translations = {
  en: {
    "meta-title": "Alberto Baraza",
    "meta-description": "Alberto Baraza, Senior Data Engineer. Clean pipelines, solid architecture, and systems that don't break.",
    "meta-title-experience": "Alberto Baraza, Experience",
    "meta-description-experience": "Alberto Baraza's career as a data engineer, from BI analyst to senior: roles, what I built, and the tools I use.",

    "nav-projects": "Projects",
    "nav-experience": "Experience",
    "coffee-short": "Buy me a coffee",
    "coffee-label": "Buy me a coffee (opens in a new tab)",

    "hero-hi": "Hello there!",
    "hero-title": "Data Engineer",
    "hero-lede": `
        I spend my mornings wrangling data, and my evenings building random stuff.
      `,

    "about-title": "About",
    "experience-lede": "Well-defined workflows and a clear objective. The foundation of a great project.",
    "about-text": `
        I started out studying software engineering, and step by step I've shaped myself into a data engineer.<br>
        Small Bash, SQL, Java, and Python
        scripts first turned into end-to-end workflows, then into entire projects, and now into broader data
        architectures. I drive technical initiatives, helping shape architecture, standards,
        and the technical roadmap.
      `,


    "proj-more-title": `More on GitHub <span class="station__arrow">↗</span>`,
    "proj-more-desc": "View my repositories and contributions on GitHub.",
    "proj-more-desc-live": "Browse the rest of my repositories and contributions.",
    "proj-no-description": "No description provided.",
    "proj-languages": "Languages",
    "proj-lang-other": "Other",

    "experience-title": "Experience",
    "tl-present": "Present",
    "tl-now": "Now",
    "dur-yr": "{n} yr",
    "dur-yrs": "{n} yrs",
    "dur-mo": "{n} mo",
    "dur-mos": "{n} mos",
    "tl-show-details": "Show details",
    "tl-hide-details": "Hide details",

    "tl-nexmart-role": "Senior Data Engineer",
    "tl-nexmart-bullets": `
              <li>Driving core data engineering initiatives, shaping architecture, standards, and the technical roadmap</li>
              <li>Building a self-healing, idempotent data layer capable of fully rebuilding from scratch, enabling confident deployments and dramatically reducing failure recovery time</li>
              <li>Driving cross-functional collaboration with Data Science, ML Engineering, and IT Platform to evolve the data infrastructure and its standards</li>
              <li>Mentoring the junior data engineer on the team</li>
            `,

    "tl-glovo2-start": "Jan 2022",
    "tl-glovo2-role": "Data Engineer II",
    "tl-glovo2-bullets": `
              <li>Owned the full lifecycle (design → deploy → maintain) of fintech data pipelines using Apache Spark, Apache Airflow, Great Expectations, AWS, Docker, and GitHub Actions</li>
              <li>Mentored junior engineers and drove a team culture of knowledge sharing and continuous improvement</li>
              <li>Contributed to migrating the fintech analytical domain from a monolith to a data mesh / data products architecture</li>
            `,

    "tl-glovo1-start": "Apr 2021",
    "tl-glovo1-end": "Dec 2021",
    "tl-glovo1-role": "Data Engineer I",
    "tl-glovo1-bullets": `
                  <li>Joined as the first Data Engineer in the Fintech area; defined and built the foundational data processes for the domain</li>
                  <li>Collaborated with cross-functional product teams to translate business needs into scalable solutions, notably contributing to the payments analytical landscape</li>
                `,

    "tl-kimitecde-end": "Jan 2021",
    "tl-kimitecde-role": "Junior Data Engineer",
    "tl-kimitecde-bullets": `
                  <li>Designed and implemented internal databases and data-driven processes from scratch</li>
                  <li>Automated tasks using PowerShell, Java, and Power Automate</li>
                  <li>Built integrations consuming REST APIs and implemented solutions with Office 365 tools (SharePoint, Power Automate)</li>
                `,

    "tl-kimitecan-role": `Junior Data Analyst <span class="timeline__badge">Internship</span>`,
    "tl-kimitecan-bullets": `
                  <li>Carried out <a class="timeline__chain" href="#edu-ual">my Bachelor's thesis</a>, applying Business Analytics to bio-sustainable techniques and the circular economy</li>
                  <li>Built Power BI dashboards for internal use and developed JDBC-based tools for data management across different DBMS platforms</li>
                  <li>Worked as SQL programmer writing custom queries using SAP B1</li>
                `,

    "tl-stuttgart-role": `Business Intelligence Analyst <span class="timeline__badge">Internship</span>`,
    "tl-stuttgart-bullets": `
                  <li>Collaborated with Microsoft Germany on a data-streaming project; performed ETL from source systems into data marts</li>
                  <li>Implemented Star and Snowflake schemas and analyzed multidimensional data with OLAP tools</li>
                  <li>Built dashboards and reports with Power BI, Power Pivot, and SQL Server Analysis Services (SSAS)</li>
                `,

    "studies-title": "Studies",
    "edu-certificate": "View certificate",
    "edu-ai-title": `AI Literacy <span class="timeline__badge">Course</span>`,
    "edu-ai-note": `AI competence training under Article 4 of the EU AI Act (KI-Kompetenz), with a final exam. Taken at <a class="timeline__chain" href="#exp-nexmart">nexMart</a>.`,
    "edu-spark-title": `Certified Associate Developer for Apache Spark 3.0 <span class="timeline__badge">Certification</span>`,
    "edu-spark-note": "Spark's architecture and execution model, plus the DataFrame API, about three quarters of the exam: transformations, joins, aggregations, reading and writing data, UDFs and Spark SQL functions. Taken in Python.",
    "edu-looker-title": `Looker and LookML <span class="timeline__badge">Courses</span>`,
    "edu-looker-date": "Apr 2021",
    "edu-looker-note": `Three courses: Getting Started with LookML, Getting Started with Looker and Building Reports in Looker. Taken at <a class="timeline__chain" href="#exp-glovo-1">Glovo</a>.`,
    "edu-udacity-title": "Data Engineering Nanodegree",
    "edu-udacity-note": "Data modelling in PostgreSQL and Apache Cassandra, a cloud data warehouse on Redshift, a data lake with Spark, and pipelines with Airflow.",
    "edu-ual-title": "Bachelor's Degree in Computer Engineering",
    "edu-ual-org": "University of Almería",
    "edu-ual-bullets": `
                <li>Specialisation in Information Technologies: computer networks, systems administration, security and web technologies</li>
                <li>Bachelor's thesis, graded 10/10: Business Analytics applied to bio-sustainable techniques and the circular economy, carried out at <a class="timeline__chain" href="#exp-kimitec-analyst">Kimitec</a></li>
                <li>Erasmus+ year at <a href="https://vistula.edu.pl/en" target="_blank" rel="noopener">Vistula University</a>, Warsaw (2017–18): databases, operating systems, web technologies and computer networks</li>
                <li>Erasmus+ traineeship at <a class="timeline__chain" href="#exp-stuttgart">Stuttgart Media University</a> (2019): credited with honours, along with its Data Warehousing and Big Data Scenarios courses</li>
              `,

    "stack-title": "Stack",
    "stack-languages": "Languages",
    "stack-data-processing": "Data Processing",
    "stack-databases": "Databases",
    "stack-infra": "Infra &amp; Cloud",
    "stack-reporting": "Reporting &amp; Monitoring",
    "stack-hint": "Grab a bubble and throw it around. Point at a logo for its name, click it to see where I've used it.",

    "footer-cta": "Let's get it started!",
    "footer-visit": "{n} visit",
    "motion-label": "Swinging buttons",
    "motion-pause": "Pause the swinging buttons",
    "motion-play": "Make the buttons swing",
    "footer-visits": "{n} visits",
    "duck-found": "You found me!",

    "theme-light": "Light theme",
    "theme-dark": "Dark theme",
    "theme-system": "System theme",
  },

  es: {
    "meta-title": "Alberto Baraza",
    "meta-description": "Alberto Baraza, Ingeniero de Datos Senior. Pipelines limpios, arquitectura sólida y sistemas que no fallan.",
    "meta-title-experience": "Alberto Baraza, Experiencia",
    "meta-description-experience": "La trayectoria de Alberto Baraza como ingeniero de datos, de analista BI a senior: puestos, lo que he construido y las herramientas que uso.",

    "nav-projects": "Proyectos",
    "nav-experience": "Experiencia",
    "coffee-short": "Buy me a coffee",
    "coffee-label": "Buy me a coffee (se abre en una pestaña nueva)",

    "hero-hi": "¡Hola!",
    "hero-title": "Ingeniero de Datos",
    "hero-lede": `
        Me paso las mañanas moviendo datos de un lado a otro y las tardes construyendo cosas al azar.
      `,

    "about-title": "Sobre mí",
    "experience-lede": "Flujos de trabajo bien definidos y un objetivo claro. La base de un gran proyecto.",
    "about-text": `
        Empecé estudiando ingeniería del software y, paso a paso, me he ido formando como ingeniero de datos.<br>
        Los pequeños scripts de Bash,
        SQL, Java y Python, poco a poco se convirtieron en flujos de trabajo completos, luego en
        proyectos enteros y ahora en arquitecturas de datos más amplias. Lidero
        iniciativas técnicas, ayudando a definir la arquitectura, los
        estándares y la hoja de ruta técnica.
      `,


    "proj-more-title": `Más en GitHub <span class="station__arrow">↗</span>`,
    "proj-more-desc": "Mira mis repositorios y contribuciones en GitHub.",
    "proj-more-desc-live": "Explora el resto de mis repositorios y contribuciones.",
    "proj-no-description": "Sin descripción.",
    "proj-languages": "Lenguajes",
    "proj-lang-other": "Otros",

    "experience-title": "Experiencia",
    "tl-present": "Actualidad",
    "tl-now": "Hoy",
    "dur-yr": "{n} año",
    "dur-yrs": "{n} años",
    "dur-mo": "{n} mes",
    "dur-mos": "{n} meses",
    "tl-show-details": "Ver detalles",
    "tl-hide-details": "Ocultar detalles",

    "tl-nexmart-role": "Ingeniero de Datos Senior",
    "tl-nexmart-bullets": `
              <li>Lidero iniciativas clave de ingeniería de datos, dando forma a la arquitectura, los estándares y la hoja de ruta técnica</li>
              <li>Construyo una capa de datos autorreparable e idempotente capaz de reconstruirse por completo desde cero, lo que permite despliegues con confianza y reduce drásticamente el tiempo de recuperación ante fallos</li>
              <li>Impulso la colaboración multidisciplinar con Data Science, ML Engineering e IT Platform para evolucionar la infraestructura de datos y sus estándares</li>
              <li>Mentorizo al ingeniero de datos junior del equipo</li>
            `,

    "tl-glovo2-start": "Ene 2022",
    "tl-glovo2-role": "Ingeniero de Datos II",
    "tl-glovo2-bullets": `
              <li>Fui responsable del ciclo de vida completo (diseño → despliegue → mantenimiento) de pipelines de datos de fintech usando Apache Spark, Apache Airflow, Great Expectations, AWS, Docker y GitHub Actions</li>
              <li>Mentoricé a ingenieros junior e impulsé una cultura de equipo de intercambio de conocimiento y mejora continua</li>
              <li>Contribuí a migrar el dominio analítico de fintech de un monolito a una arquitectura de data mesh / data products</li>
            `,

    "tl-glovo1-start": "Abr 2021",
    "tl-glovo1-end": "Dic 2021",
    "tl-glovo1-role": "Ingeniero de Datos I",
    "tl-glovo1-bullets": `
                  <li>Me incorporé como el primer Ingeniero de Datos en el área de Fintech; definí y construí los procesos de datos fundacionales del dominio</li>
                  <li>Colaboré con equipos de producto multidisciplinares para traducir necesidades de negocio en soluciones escalables, contribuyendo notablemente al panorama analítico de pagos</li>
                `,

    "tl-kimitecde-end": "Ene 2021",
    "tl-kimitecde-role": "Ingeniero de Datos Junior",
    "tl-kimitecde-bullets": `
                  <li>Diseñé e implementé bases de datos internas y procesos basados en datos desde cero</li>
                  <li>Automaticé tareas usando PowerShell, Java y Power Automate</li>
                  <li>Construí integraciones consumiendo APIs REST e implementé soluciones con herramientas de Office 365 (SharePoint, Power Automate)</li>
                `,

    "tl-kimitecan-role": `Analista de Datos Junior <span class="timeline__badge">Prácticas</span>`,
    "tl-kimitecan-bullets": `
                  <li>Realicé <a class="timeline__chain" href="#edu-ual">el Trabajo de Fin de Grado</a>, aplicando Business Analytics a técnicas biosostenibles y la economía circular</li>
                  <li>Construí dashboards de Power BI para uso interno y desarrollé herramientas basadas en JDBC para la gestión de datos entre distintos SGBD</li>
                  <li>Trabajé como programador SQL escribiendo consultas personalizadas usando SAP B1</li>
                `,

    "tl-stuttgart-role": `Analista de Business Intelligence <span class="timeline__badge">Prácticas</span>`,
    "tl-stuttgart-bullets": `
                  <li>Colaboré con Microsoft Alemania en un proyecto de streaming de datos; realicé ETL desde sistemas fuente hacia data marts</li>
                  <li>Implementé esquemas en estrella y copo de nieve, y analicé datos multidimensionales con herramientas OLAP</li>
                  <li>Construí dashboards e informes con Power BI, Power Pivot y SQL Server Analysis Services (SSAS)</li>
                `,

    "studies-title": "Formación",
    "edu-certificate": "Ver certificado",
    "edu-ai-title": `Competencia en IA <span class="timeline__badge">Curso</span>`,
    "edu-ai-note": `Formación en competencia en IA según el artículo 4 del Reglamento Europeo de IA (KI-Kompetenz), con examen final. Realizada en <a class="timeline__chain" href="#exp-nexmart">nexMart</a>.`,
    "edu-spark-title": `Certified Associate Developer for Apache Spark 3.0 <span class="timeline__badge">Certificación</span>`,
    "edu-spark-note": "La arquitectura y el modelo de ejecución de Spark, más la API de DataFrames, unas tres cuartas partes del examen: transformaciones, joins, agregaciones, lectura y escritura de datos, UDF y funciones de Spark SQL. En Python.",
    "edu-looker-title": `Looker y LookML <span class="timeline__badge">Cursos</span>`,
    "edu-looker-date": "Abr 2021",
    "edu-looker-note": `Tres cursos: Getting Started with LookML, Getting Started with Looker y Building Reports in Looker. Realizados en <a class="timeline__chain" href="#exp-glovo-1">Glovo</a>.`,
    "edu-udacity-title": "Data Engineering Nanodegree",
    "edu-udacity-note": "Modelado de datos en PostgreSQL y Apache Cassandra, un data warehouse en la nube con Redshift, un data lake con Spark y pipelines con Airflow.",
    "edu-ual-title": "Grado en Ingeniería Informática",
    "edu-ual-org": "Universidad de Almería",
    "edu-ual-bullets": `
                <li>Mención en Tecnologías de la Información: redes de computadores, administración de sistemas, seguridad y tecnologías web</li>
                <li>Trabajo de Fin de Grado, calificado con un 10: Business Analytics aplicado a técnicas biosostenibles y la economía circular, realizado en <a class="timeline__chain" href="#exp-kimitec-analyst">Kimitec</a></li>
                <li>Año Erasmus+ en la <a href="https://vistula.edu.pl/en" target="_blank" rel="noopener">Vistula University</a> de Varsovia (2017–18): bases de datos, sistemas operativos, tecnologías web y redes de computadores</li>
                <li>Prácticas Erasmus+ en la <a class="timeline__chain" href="#exp-stuttgart">Stuttgart Media University</a> (2019): reconocidas con Matrícula de Honor, junto con sus asignaturas de Data Warehousing y Big Data Scenarios</li>
              `,

    "stack-title": "Tecnologías",
    "stack-languages": "Lenguajes",
    "stack-data-processing": "Procesamiento de Datos",
    "stack-databases": "Bases de Datos",
    "stack-infra": "Infraestructura y Cloud",
    "stack-reporting": "Reporting y Monitorización",
    "stack-hint": "Agarra una burbuja y lánzala. Pasa por encima de un logo para ver su nombre y haz clic para ver dónde lo he usado.",

    "footer-cta": "¡Manos a la obra!",
    "footer-visit": "{n} visita",
    "motion-label": "Botones que se balancean",
    "motion-pause": "Pausar el balanceo de los botones",
    "motion-play": "Activar el balanceo de los botones",
    "footer-visits": "{n} visitas",
    "duck-found": "¡Me has encontrado!",

    "theme-light": "Tema claro",
    "theme-dark": "Tema oscuro",
    "theme-system": "Tema del sistema",
  },
};

// The head script has already chosen it (the one stored, else the browser's) and set it on <html>
let currentLang = document.documentElement.lang === "es" ? "es" : "en";

const t = (key) => (translations[currentLang] && translations[currentLang][key]) || translations.en[key] || "";

const applyTranslations = () => {
  document.documentElement.setAttribute("lang", currentLang);

  // A key this file doesn't have leaves what the page already says: a browser can hold an older
  // copy of this file than of the page, and would otherwise blank every text added since.
  document.querySelectorAll("[data-i18n]").forEach((el) => {
    const html = t(el.dataset.i18n);
    if (html) el.innerHTML = html;
  });

  document.querySelectorAll("[data-i18n-aria]").forEach((el) => {
    const label = t(el.dataset.i18nAria);
    if (label) el.setAttribute("aria-label", label);
  });

  document.querySelectorAll("[data-i18n-content]").forEach((el) => {
    const content = t(el.dataset.i18nContent);
    if (content) el.setAttribute("content", content);
  });

  document.querySelectorAll(".lang-toggle__btn").forEach((btn) => {
    const active = btn.dataset.lang === currentLang;
    btn.classList.toggle("is-active", active);
    btn.setAttribute("aria-pressed", String(active));
  });

  document.dispatchEvent(new CustomEvent("langchange", { detail: { lang: currentLang } }));
};

const setLang = (lang) => {
  currentLang = lang === "es" ? "es" : "en";
  try {
    localStorage.setItem("lang", currentLang);
  } catch {
    // storage blocked: the choice applies for this visit but won't be remembered
  }
  applyTranslations();
};

document.addEventListener("DOMContentLoaded", () => {
  applyTranslations();

  document.querySelectorAll(".lang-toggle__btn").forEach((btn) => {
    btn.addEventListener("click", () => setLang(btn.dataset.lang));
  });
});

window.i18n = { t, getLang: () => currentLang, setLang };
