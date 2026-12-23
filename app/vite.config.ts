import { defineConfig, type Plugin } from "vite";
import react from "@vitejs/plugin-react";
import { readdirSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import site from "./site.json";

/** Páginas que dependem do e-mail de contato (privacidade, termos, contato) só entram no build quando ele existe em site.json. */
const PRECISAM_DE_EMAIL = ["privacidade", "termos", "contato"];
const PAGINAS = readdirSync(join(dirname(fileURLToPath(import.meta.url)), "paginas"))
  .filter((f) => f.endsWith(".html"))
  .map((f) => f.slice(0, -5))
  .filter((p) => site.email || !PRECISAM_DE_EMAIL.includes(p));

// Em desenvolvimento, o Vite serve o site e repassa /api para o Wrangler (Pages Functions + D1 local).
export default defineConfig({
  plugins: [react(), paginas()],
  server: { port: 5173, proxy: { "/api": "http://localhost:8788" } },
  build: { rollupOptions: { input: { index: "index.html", ...Object.fromEntries(PAGINAS.map((p) => [p, `paginas/${p}.html`])) } } },
});

/** Rodapé e cabeçalho comuns, metatags por página, páginas na raiz do site e sitemap.xml. */
function paginas(): Plugin {
  const links: [string, string][] = [
    ["/como-jogar", "Como jogar"],
    ["/perguntas-frequentes", "Perguntas frequentes"],
    ["/sobre", "Sobre"],
    ...(site.email ? ([["/termos", "Termos de uso"], ["/privacidade", "Política de privacidade"], ["/contato", "Contato"]] as [string, string][]) : []),
  ];
  const rodape = `<footer class="rodape-site">
  <a class="marca" href="/"><img src="/favicon.svg" alt="" width="30" height="30" /><b>WHO<span>SING</span></b></a>
  <nav aria-label="Páginas do site">${links.map(([href, nome]) => `<a href="${href}">${nome}</a>`).join("")}</nav>
  <small>© ${new Date().getFullYear()} WhoSing. Prévias de áudio: Apple Music.</small>
</footer>`;
  const tema = `<script>try{var t=localStorage.getItem("whosing:tema");if(t==="claro"||t==="escuro")document.documentElement.dataset.tema=t}catch(e){}</script>`;
  return {
    name: "whosing-paginas",
    enforce: "post",
    transformIndexHtml: {
      order: "pre",
      handler(html, ctx) {
        const nome = ctx.path.replace(/^\/(paginas\/)?/, "").replace(/\.html$/, "");
        const caminho = nome === "index" ? "/" : `/${nome}`;
        const titulo = html.match(/<title>(.*?)<\/title>/)?.[1] ?? "WhoSing";
        const descricao = html.match(/<meta name="description" content="(.*?)"/)?.[1] ?? "";
        const cabeca = [
          tema,
          `<link rel="icon" href="/favicon.svg" type="image/svg+xml" />`,
          `<link rel="apple-touch-icon" href="/apple-touch-icon.png" />`,
          `<meta name="theme-color" content="#fbd530" />`, // a capa amarela continua na barra do navegador, nos dois temas
          nome === "404" ? `<meta name="robots" content="noindex" />` : `<link rel="canonical" href="${site.dominio}${caminho}" />`,
          `<meta property="og:site_name" content="WhoSing" />`,
          `<meta property="og:type" content="website" />`,
          `<meta property="og:title" content="${titulo}" />`,
          `<meta property="og:description" content="${descricao}" />`,
          `<meta property="og:url" content="${site.dominio}${caminho}" />`,
          `<meta property="og:image" content="${site.dominio}/og.png" />`,
          `<meta property="og:locale" content="pt_BR" />`,
          `<meta name="twitter:card" content="summary_large_image" />`,
        ].join("\n    ");
        return html
          .replace("<!--#cabeca-->", cabeca)
          .replace("<!--#rodape-->", rodape)
          .replaceAll("%EMAIL%", site.email ?? "%EMAIL%");
      },
    },
    generateBundle(_, bundle) {
      // paginas/sobre.html → sobre.html, servido pelo Pages em /sobre.
      for (const arquivo of Object.values(bundle)) {
        if (arquivo.fileName.startsWith("paginas/")) arquivo.fileName = arquivo.fileName.slice("paginas/".length);
      }
      const urls = ["/", "/nacional", "/internacional", ...PAGINAS.filter((p) => p !== "404").map((p) => `/${p}`)];
      this.emitFile({
        type: "asset",
        fileName: "sitemap.xml",
        source: `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls.map((u) => `  <url><loc>${site.dominio}${u}</loc></url>`).join("\n")}\n</urlset>\n`,
      });
    },
  };
}
