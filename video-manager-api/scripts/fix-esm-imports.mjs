import { readdir, readFile, stat, writeFile } from "fs/promises"
import { dirname, extname, join, resolve } from "path"
import { fileURLToPath } from "url"

const __filename = fileURLToPath(import.meta.url)
const __dirname = dirname(__filename)
const distDir = resolve(__dirname, "../dist")

const IMPORT_EXPORT_REGEX = /(from\s+["'])(\.\.?\/[^"']+)(["'])/g

async function getJsFiles(dir) {
   const entries = await readdir(dir, { withFileTypes: true })
   const files = await Promise.all(
      entries.map(entry => {
         const fullPath = join(dir, entry.name)
         return entry.isDirectory() ? getJsFiles(fullPath) : fullPath
      })
   )
   return files.flat().filter(file => extname(file) === ".js")
}

async function resolveSpecifier(fileDir, specifier) {
   if (/\.(js|mjs|cjs|json)$/.test(specifier)) {
      return specifier
   }

   const candidate = resolve(fileDir, specifier)
   try {
      const info = await stat(candidate)
      if (info.isDirectory()) {
         return `${specifier}/index.js`
      }
   } catch {
      // Not a directory; treat as a module file path
   }

   return `${specifier}.js`
}

async function fixFile(filePath) {
   const content = await readFile(filePath, "utf8")
   const fileDir = dirname(filePath)
   const matches = [...content.matchAll(IMPORT_EXPORT_REGEX)]

   if (matches.length === 0) return

   let updated = ""
   let lastIndex = 0

   for (const match of matches) {
      const [fullMatch, prefix, specifier, suffix] = match
      const startIndex = match.index
      const resolved = await resolveSpecifier(fileDir, specifier)
      updated += content.slice(lastIndex, startIndex)
      updated += `${prefix}${resolved}${suffix}`
      lastIndex = startIndex + fullMatch.length
   }

   updated += content.slice(lastIndex)

   if (updated !== content) {
      await writeFile(filePath, updated, "utf8")
   }
}

async function main() {
   const jsFiles = await getJsFiles(distDir)
   await Promise.all(jsFiles.map(fixFile))
}

main()
