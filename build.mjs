import { build } from "esbuild"
import { readFile, mkdir, writeFile } from "node:fs/promises"

const bundle = async (entry) => {
  const result = await build({
    entryPoints: [entry],
    bundle: true,
    minify: true,
    write: false,
    target: "es2022",
    loader: { ".woff2": "dataurl", ".png": "dataurl", ".svg": "text" },
  })
  return result.outputFiles[0].text
}
const css = await bundle("src/style.css")
const js = await bundle("src/main.ts")
const licenses = await Promise.all(
  ["@fontsource-variable/nunito", "@fontsource/lilita-one"].map((name) =>
    readFile(`node_modules/${name}/LICENSE`, "utf8"),
  ),
)
const html = `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
<title>Stick Siege</title>
<style>${css}</style>
</head>
<body>
<main id="game"></main>
<script>${js}</script>
<!-- Font licenses
${licenses.join("\n").replaceAll("--", "- -")}
-->
</body>
</html>`
await mkdir("dist", { recursive: true })
await writeFile("dist/Stick Siege.html", html)
console.log("Built dist/Stick Siege.html")
