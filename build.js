import { createHash } from 'node:crypto'
import { cpSync, readFileSync, readdirSync, writeFileSync, mkdirSync, unlinkSync } from 'node:fs'

const files = readdirSync('public', { recursive: true, withFileTypes: true })
  .filter((f) => f.isFile())
  .map((f) => (f.parentPath + '/' + f.name).replaceAll('\\', '/').slice('public/'.length))
  .sort()
const { version } = JSON.parse(readFileSync('package.json', 'utf8'))
const hash = createHash('sha256').update(version)
mkdirSync('dist', { recursive: true })
// Remove obsolete generated files so they never ship after a rename.
for (const f of readdirSync('dist', { recursive: true, withFileTypes: true })) {
  if (f.isFile()) unlinkSync(f.parentPath + '/' + f.name)
}
for (const file of files) {
  const path = 'public/' + file
  hash.update(file).update(readFileSync(path))
  cpSync(path, 'dist/' + file)
}
const worker = readFileSync('worker.js', 'utf8')
const key = hash.update(worker).digest('hex').slice(0, 16)
const label = `v${version} · ${key.slice(0, 6)}`
writeFileSync('dist/app.js', readFileSync('dist/app.js', 'utf8').replace('__ARCADE_VERSION__', label))
writeFileSync(
  'dist/sw.js',
  `const CACHE='adriana-${key}'\nconst ASSETS=${JSON.stringify(files)}\n` + worker,
)
console.log(`Built ${files.length} assets for ${label}`)
