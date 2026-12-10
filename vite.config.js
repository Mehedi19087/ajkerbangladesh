import { fileURLToPath } from "node:url";
import { readFile } from "node:fs/promises";
import react from "@vitejs/plugin-react";
import tailwindcss from "@tailwindcss/vite";
import { defineConfig, loadEnv } from "vite";
import { API_BASE, TENANT_SLUG } from "./src/lib/news-config.js";
import { sendArticlePage } from "./src/lib/article-page.server.js";


const articleRoute = /^\/(?:news|article)\/([^/]+)\/?$/;

function articlePreviews(config) {
  function install(server, preview) {
    server.middlewares.use(async (request, response, next) => {
      const { pathname } = new URL(request.url, "http://localhost");
      const match = pathname.match(articleRoute);
      if (!match || !["GET", "HEAD"].includes(request.method)) return next();

      try {
        const file = preview ? `${server.config.build.outDir}/index.html` : "index.html";
        let html = await readFile(file, "utf8");
        if (!preview) html = await server.transformIndexHtml(pathname, html);
        await sendArticlePage(request, response, html, match[1], { ...config, origin: config.origin || `http://${request.headers.host}` });
      } catch (error) {
        next(error);
      }
    });
  }

  return {
    name: "article-previews",
    configureServer: (server) => install(server, false),
    configurePreviewServer: (server) => install(server, true),
  };
}

export default defineConfig(({ mode, command }) => {
  const env = loadEnv(mode, process.cwd(), "NEWS_");
  const target = (env.NEWS_API_BASE_URL || API_BASE).replace(/\/+$/, "");
  const tenant = env.NEWS_TENANT_SLUG || TENANT_SLUG;

  const demo = env.NEWS_DEMO_MODE === "true" ||
    (!env.NEWS_DEMO_MODE && command === "serve" && mode === "development" && !tenant);

  return {
    plugins: [
      react(),
      tailwindcss(),
      articlePreviews({ apiBase: target, tenant, demo, origin: env.NEWS_SITE_ORIGIN }),
      ...(tenant && !demo ? [{
        name: "preconnect-to-news-api",
        transformIndexHtml: () => [{
          tag: "link",
          attrs: { rel: "preconnect", href: new URL(target).origin, crossorigin: "" },
          injectTo: "head",
        }],
      }] : []),
    ],
    resolve: { alias: { "@": fileURLToPath(new URL("./src", import.meta.url)) } },
    define: Object.fromEntries(
      ["NEWS_API_BASE_URL", "NEWS_TENANT_SLUG", "NEWS_SITE_ORIGIN", "NEWS_DEMO_MODE"]
        .map((key) => [`import.meta.env.${key}`, JSON.stringify(env[key] || "")])
    ),
    server: {
      port: 3000,
    },
  };
});
