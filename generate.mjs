import { createServer } from "vite";
import { readFileSync, writeFileSync, mkdirSync } from "node:fs";
import { renderToString } from "react-dom/server";
import { createElement } from "react";
const server = await createServer({
  server: { middlewareMode: true, hmr: false },
  appType: "custom",
});
try {
  const { default: App, projects } = await server.ssrLoadModule("/src/App.tsx");
  const html = readFileSync("dist/index.html", "utf8");
  for (const path of ["/", ...Object.keys(projects)]) {
    const title = projects[path]?.title;
    const body = renderToString(createElement(App, { initial: path }));
    mkdirSync("dist" + path, { recursive: true });
    const output = html
      .replace('id="root"', 'id="root" data-route="' + path + '"')
      .replace("<!--site-->", () => body)
      .replace(
        "<title>Amaan",
        title ? "<title>" + title + " — Amaan" : "<title>Amaan",
      );
    writeFileSync("dist" + path + "/index.html", output);
    if (title) writeFileSync("dist" + path + ".html", output);
  }
} finally {
  await server.close();
}
