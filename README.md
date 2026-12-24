# 🚀 Jhosep Argomedo — Personal Portfolio

<div align="center">

[![Live Demo](https://img.shields.io/badge/Demo-Live_Preview-blue?style=for-the-badge&logo=cloudflare)](https://jhosep-ac.pages.dev/)
[![React](https://img.shields.io/badge/React-19.2-61DAFB?style=for-the-badge&logo=react&logoColor=black)](https://react.dev/)
[![Vite](https://img.shields.io/badge/Vite-7.3-646CFF?style=for-the-badge&logo=vite&logoColor=white)](https://vite.dev/)
[![Motion](https://img.shields.io/badge/Motion-Framer_Motion-F08?style=for-the-badge&logo=framer&logoColor=white)](https://motion.dev/)
[![License](https://img.shields.io/badge/License-MIT-green?style=for-the-badge)](LICENSE)

**Portafolio web interactivo y moderno desarrollado con React, Vite, Motion y OGL.**

[Ver Demo en Vivo](https://jhosep-ac.pages.dev/) · [Reportar un Error](https://github.com/JhosepAC/my-portfolio/issues) · [Solicitar una Mejora](https://github.com/JhosepAC/my-portfolio/issues)

</div>

---

## 📖 Descripción

Portafolio profesional de **Jhosep Argomedo**, estudiante de Ingeniería de Software (UPC, Perú) y desarrollador Full Stack. Diseñado con un enfoque moderno, minimalista y de alto rendimiento, incorporando animaciones fluidas, renderizado WebGL para fondos interactivos y soporte completo para múltiples idiomas y temas.

---

## ✨ Características Principales

- 🌐 **Internacionalización (i18n)**: Soporte completo en Español (predeterminado) e Inglés (`/en`) determinado por la URL, con rutas prerenderizadas y metadatos `canonical`/`hreflang` recíprocos (`i18next`).
- 🌗 **Modo Oscuro / Claro**: Selector de temas dinámico con persistencia en `localStorage` y soporte para preferencias del sistema.
- 🎨 **Animaciones Fluidas & Microinteracciones**: Desarrollado con `Motion` (Framer Motion) optimizado mediante `LazyMotion`, botones magnéticos y transiciones de scroll.
- 🌌 **Fondo Interactivo WebGL**: Partículas y grilla interactiva renderizadas con alto rendimiento utilizando `OGL`.
- 💻 **Terminal Interactiva**: Componente interactivo en la sección Hero simulando una interfaz de línea de comandos.
- 📱 **Diseño Totalmente Responsive**: Adaptado a todo tipo de pantallas y dispositivos móviles.
- 📄 **Descarga y Visualización de CV**: Integración con `react-pdf` y `pdfjs-dist` para previsualización y descarga directa del currículum.
- ⚡ **Alto Rendimiento**: Construido sobre **Vite 7** y **React 19** para tiempos de carga y respuesta ultrarrápidos.

---

## 🛠️ Tecnologías y Herramientas

### Frontend Core
- **[React 19](https://react.dev/)**: Biblioteca principal de interfaz de usuario.
- **[Vite 7](https://vite.dev/)**: Entorno de desarrollo y empaquetador ultrarrápido.
- **[React Router v7](https://reactrouter.com/)**: Enrutamiento declarativo; las rutas públicas se prerenderizan como HTML estático y se hidratan en el cliente.

### Estilos y Animaciones
- **[Motion](https://motion.dev/)**: Animaciones y transiciones avanzadas.
- **[OGL](https://github.com/oframe/ogl)**: Motor WebGL ligero para efectos visuales y shaders.
- **[Lucide React](https://lucide.dev/) & [Iconify](https://icon-sets.iconify.design/)**: Conjunto completo y personalizable de iconos vectoriales.
- **CSS3 Moderno**: Variables CSS (Custom Properties), soporte de media queries y diseño responsive.

### Internacionalización & Utilidades
- **[i18next](https://www.i18next.com/)** & **react-i18next**: Gestión y traducción del contenido.
- **[react-pdf](https://react-pdf.org/)**: Visualización y renderizado de documentos PDF.

---

## 📁 Estructura del Proyecto

```plaintext
my_portfolio/
├── public/                # Archivos estáticos y favicons
├── src/
│   ├── assets/            # Imágenes, logos y recursos multimedia
│   ├── components/        # Componentes modulares
│   │   ├── common/        # Componentes compartidos (Navbar, Loader, Terminal, Grid, Particles, etc.)
│   │   ├── contact/       # Sección de contacto
│   │   ├── education/     # Sección de educación
│   │   ├── experience/    # Sección de experiencia laboral
│   │   ├── footer/        # Pie de página
│   │   ├── projects/      # Sección y tarjetas de proyectos
│   │   └── skills/        # Sección de habilidades técnicas
│   ├── context/           # React Context (AppReady, ThemeContext)
│   ├── data/              # Datos estáticos (proyectos, experiencia, educación)
│   ├── hooks/             # Custom Hooks (useLoading, etc.)
│   ├── i18n/              # Configuración y archivos de traducción (ES / EN)
│   ├── pages/             # Vistas de la aplicación (Home)
│   ├── styles/            # Hojas de estilo CSS por sección y globales
│   ├── utils/             # Funciones de ayuda y variantes de animación
│   ├── App.jsx            # Componente raíz con proveedores de contexto
│   └── main.jsx           # Punto de entrada de la aplicación
├── index.html             # Plantilla HTML principal y metadatos SEO
├── package.json           # Dependencias y scripts de Node.js
└── vite.config.js         # Configuración de Vite
```

---

## 🚀 Instalación y Puesta en Marcha

Sigue estos pasos para clonar y ejecutar el proyecto en tu entorno local:

### Prerrequisitos
- **Node.js** (20.19+ o 22.12+; recomendado 24, requisito de Vite 7)
- **npm** o gestor de paquetes de tu preferencia (yarn, pnpm)

### Pasos

1. **Clonar el repositorio:**
   ```bash
   git clone https://github.com/JhosepAC/my-portfolio.git
   cd my-portfolio
   ```

2. **Instalar dependencias:**
   ```bash
   npm install
   ```

3. **Iniciar el servidor de desarrollo:**
   ```bash
   npm run dev
   ```
   Abre [http://localhost:5173](http://localhost:5173) en tu navegador para ver el resultado.

4. **Compilar para producción (cliente + SSR + prerender):**
   ```bash
   npm run build
   ```

5. **Validar SEO, lint, pruebas y dependencias:**
   ```bash
   npm run validate:seo
   npm run lint
   npm test
   npm audit
   ```

6. **Previsualizar la compilación de producción:**
   ```bash
   npm run preview
   ```
   `vite preview` sirve el build, pero no emula las rutas limpias, `_redirects`, `_headers` ni el `404.html` de Cloudflare Pages. Para validar el comportamiento final usa Cloudflare Pages o un servidor compatible (por ejemplo, Wrangler).

---

## SEO, prerenderizado y despliegue

- `npm run build` genera 22 rutas públicas prerenderizadas (Español e Inglés), `404.html`, `sitemap.xml`, 64 reglas en `_redirects` sin catch-all SPA, imágenes Open Graph 1200×630, `portfolio.json` y el manifiesto de build.
- **Para revisores con IA:** `/portfolio.json` expone el perfil, las 22 rutas localizadas y los 9 proyectos con estados, tecnologías, enlaces validados, URLs canónicas y contenido bilingüe de cada caso de estudio; se genera desde las mismas fuentes que las páginas HTML. Todas las páginas declaran enlaces de descubrimiento hacia `/portfolio.json`, `/cv.md`, `/llms.txt` y `/.well-known/ai-catalog.json` (4 entradas).
- **Seguridad:** CSP con `script-src-attr 'none'` y sin `unsafe-inline`/`unsafe-eval` en `script-src`; la carga de fuentes se activa mediante `public/font-loader.js`; los enlaces externos usan `rel="noopener noreferrer"` y las URLs de GitHub se validan con `isGitHubUrl`.
- Arquitectura, reglas de mantenimiento y checklist de despliegue: [`SEO_MAINTENANCE_GUIDE.md`](./SEO_MAINTENANCE_GUIDE.md) y [`SEO_IMPLEMENTATION_REPORT.md`](./SEO_IMPLEMENTATION_REPORT.md).
- El despliegue en Cloudflare Pages usa `npm run build` como comando de build y `dist` como directorio de salida.

---

## Analítica, formulario y variables de entorno

El seguimiento es opcional y se configura mediante variables de entorno de Vite (ver `.env.example`; no subas `.env`):

- `VITE_FORMSPREE_ENDPOINT`: endpoint público del formulario de contacto (Formspree). En producción debe configurarse en las variables de entorno de Cloudflare Pages.
- `VITE_GA4_ID`: ID de medición de Google Analytics 4 (`G-XXXXXXXXXX`). Si está vacío, GA4 no se carga.
- `VITE_CLARITY_ID`: ID de proyecto de Microsoft Clarity; si no se define, usa el ID existente del portafolio (`zg7b13vti7`).

La lógica vive en `src/utils/analytics.js` y se inicializa una sola vez desde `src/main.jsx`, fuera del render de React, únicamente en compilaciones de producción (`import.meta.env.PROD`) y respetando Do Not Track / Global Privacy Control. No se cargan scripts durante el SSR ni en `npm run dev`.

El formulario de contacto incluye un campo trampa oculto (`_gotcha`) que descarta envíos automáticos sin hacer la petición y límites de longitud validados en ambos idiomas (nombre 100, correo 254, asunto 150, mensaje 5000 caracteres). Estas medidas son del lado del cliente; el filtrado antispam del lado del servidor corresponde a Formspree.

Para comprobar la integración localmente, ejecuta `npm run build` y `npm run preview` (o sirve `dist/` con un servidor compatible con Cloudflare Pages). Verifica en la pestaña Network del navegador la carga de `https://www.clarity.ms/tag/zg7b13vti7` (y `gtag/js` si configuraste `VITE_GA4_ID`) y revisa las visitas en los paneles correspondientes. No envíes el formulario real sin autorización del propietario.

---

## 📬 Contacto

- **Nombre**: Jhosep Argomedo
- **Sitio Web**: [https://jhosep-ac.pages.dev/](https://jhosep-ac.pages.dev/)
- **GitHub**: [JhosepAC](https://github.com/JhosepAC)
- **LinkedIn**: [Jhosep Argomedo](https://www.linkedin.com/in/jhosep-ac/)

---
