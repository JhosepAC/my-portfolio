export const TECHNOLOGY_BRANDS = {
    TypeScript: ['devicon:typescript', '#3178c6'], JavaScript: ['devicon:javascript', '#f0db4f'],
    Python: ['devicon:python', '#4b8bbe'], React: ['devicon:react', '#61dafb'],
    'Next.js': ['simple-icons:nextdotjs', 'currentColor'], 'Tailwind CSS': ['devicon:tailwindcss', '#38bdf8'],
    Git: ['devicon:git', '#f05032'], Rust: ['simple-icons:rust', '#ef9a70'], Tauri: ['simple-icons:tauri', '#24c8d8'],
    SQLite: ['simple-icons:sqlite', '#51b7d8'], Supabase: ['devicon:supabase', '#3ecf8e'],
    PostgreSQL: ['devicon:postgresql', '#6fa4ce'], HTML: ['devicon:html5', '#e34f26'],
    CSS: ['devicon:css3', '#1a9bde'], Java: ['devicon:java', '#e76f00'], 'C#': ['devicon:csharp', '#a179dc'],
    'C++': [null, '#5c9cdb'], Shell: ['simple-icons:linux', 'currentColor'],
};

export function technologyColor(name) { return TECHNOLOGY_BRANDS[name]?.[1] || 'var(--catalog-cyan)'; }

