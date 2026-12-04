import fs from "node:fs";
import path from "node:path";

export function walk(dir, out = []) {
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    if (entry.name === "node_modules" || entry.name === ".git" || entry.name === ".smoke" || entry.name === "_site") {
      continue;
    }
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) walk(full, out);
    else out.push(full);
  }
  return out;
}

/** Public HTML pages, as URLs a static server can open. */
export function htmlPages(root) {
  return walk(root)
    .filter((file) => file.endsWith(".html"))
    .map((file) => {
      const rel = path.relative(root, file).split(path.sep).join("/");
      let urlPath = rel;
      if (urlPath.endsWith("/index.html")) urlPath = urlPath.slice(0, -"index.html".length);
      else if (urlPath === "index.html") urlPath = "";
      const url = `/${urlPath}`;
      const name = (rel.replace(/\/index\.html$/, "").replace(/\.html$/, "").replaceAll("/", "-") || "home");
      return { file, rel, url, name };
    })
    .sort((a, b) => a.rel.localeCompare(b.rel));
}
