import { createHash } from 'node:crypto'
import { cpSync, readFileSync, readdirSync, writeFileSync, mkdirSync, unlinkSync } from 'node:fs'

const files = readdirSync('public', { recursive: true, withFileTypes: true })
  .filter((f) => f.isFile())
  .map((f) => (f.parentPath + '/' + f.name).replaceAll('\\', '/').slice('public/'.length))
  .sort()
const version = createHash('sha256')
mkdirSync('dist', { recursive: true })
// Remove obsolete generated files so they never ship after a rename.
for (const f of readdirSync('dist', { recursive: true, withFileTypes: true })) {
  if (f.isFile()) unlinkSync(f.parentPath + '/' + f.name)
}
for (const file of files) {
  const path = 'public/' + file
  version.update(file).update(readFileSync(path))
  cpSync(path, 'dist/' + file)
}
const worker = readFileSync('worker.js', 'utf8')
const key = version.update(worker).digest('hex').slice(0, 16)
writeFileSync(
  'dist/sw.js',
  `const CACHE='adriana-${key}'\nconst ASSETS=${JSON.stringify(files)}\n` + worker,
)
console.log(`Built ${files.length} assets for ${key}`)
