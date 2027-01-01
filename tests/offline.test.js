import test from 'node:test'
import assert from 'node:assert/strict'
import vm from 'node:vm'
import { readFileSync, readdirSync } from 'node:fs'

test('the home screen identifies the release and offline build', () => {
  const { version } = JSON.parse(readFileSync('package.json', 'utf8'))
  const [, key] = readFileSync('dist/sw.js', 'utf8').match(/CACHE='adriana-([a-f0-9]{16})'/)
  const app = readFileSync('dist/app.js', 'utf8')
  assert.ok(app.includes(`class="version">v${version} · ${key.slice(0, 6)}`))
  assert.doesNotMatch(app, /__ARCADE_VERSION__/)
})

test('service worker serves every shipped resource with the network disabled', async () => {
  const base = 'https://example.test/arcade/'
  const handlers = {}
  const stored = new Map()
  const cache = {
    async addAll(requests) {
      for (const req of requests) {
        assert.equal(req.credentials, 'same-origin')
        const file = req.url.slice(base.length) || 'index.html'
        stored.set(req.url, readFileSync('dist/' + file))
      }
    },
    match(url) {
      return stored.get(url)
    },
  }
  const deleted = []
  const sandbox = {
    URL,
    Request,
    self: {
      registration: { scope: base },
      clients: { claim: async () => {} },
      addEventListener: (event, fn) => {
        handlers[event] = fn
      },
    },
    caches: {
      open: async () => cache,
      keys: async () => ['adriana-previous', 'adriana-other-path'],
      match: async (url, options) => url === base && options.cacheName === 'adriana-previous',
      delete: async key => deleted.push(key),
    },
    fetch: () => assert.fail('Unexpected network request'),
  }
  vm.runInNewContext(readFileSync('dist/sw.js', 'utf8'), sandbox)
  async function dispatch(type, resource = '') {
    let result
    const capture = (p) => {
      result = p
    }
    handlers[type]({ waitUntil: capture, respondWith: capture, request: new Request(base + resource) })
    return result
  }
  await dispatch('install')
  await dispatch('activate')
  assert.deepEqual(deleted, ['adriana-previous'])
  for (const item of readdirSync('dist', { recursive: true, withFileTypes: true })) {
    if (!item.isFile() || item.name === 'sw.js') continue
    const path = item.parentPath + '/' + item.name
    assert.deepEqual(await dispatch('fetch', path.slice(5)), readFileSync(path))
  }
  assert.deepEqual(await dispatch('fetch', '?launch'), readFileSync('dist/index.html'))
  assert.equal(await dispatch('fetch', 'auth/sign-in'), undefined)
})
