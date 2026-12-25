import { readFileSync } from 'node:fs'
import { createRequire } from 'node:module'
import { resolve } from 'node:path'
import type { Plugin } from 'vite'

// The atlas owns its URL fragment and loads classic scripts in a specific order.
// Build a single, independent document without exposing the research workspace.
export function atlasPage(): Plugin {
  const directory = 'where-things-come-from/'
  const entry = directory + 'index.html'
  const source = resolve('research/production-world')
  const standalone: () => string = createRequire(import.meta.url)(resolve(source, 'offline.cjs'))
  function render() {
    const footer = readFileSync(resolve(source, 'portfolio.html'), 'utf8')
    const styles = readFileSync(resolve(source, 'portfolio.css'), 'utf8')
    return standalone()
      .replace('<html lang="zh-CN">', '<html lang="zh-CN" data-default-lang="en" data-language-key="ap-language">')
      .replace('<link rel="icon" href="data:,">', '<link rel="icon" href="../ap.svg" type="image/svg+xml">')
      .replace('</head>', () => '<meta name="description" content="Explore 252 supply chains across 20 sectors in a bilingual 3D atlas by Anyang Peng."><style>' + styles + '</style></head>')
      .replace('</main>', () => '</main>' + footer)
  }

  return {
    name: 'industry-atlas',
    configureServer(server) {
      const base = server.config.base
      server.middlewares.use((request, response, next) => {
        const url = new URL(request.url || '/', 'http://localhost')
        if (url.pathname === base + directory.slice(0, -1)) {
          response.writeHead(302, { Location: base + directory + url.search }).end()
        } else if (url.pathname === base + directory || url.pathname === base + entry) {
          response.writeHead(200, { 'Content-Type': 'text/html; charset=utf-8', 'Cache-Control': 'no-cache' })
          response.end(render())
        } else next()
      })
    },
    generateBundle() {
      this.emitFile({ type: 'asset', fileName: entry, source: render() })
    },
  }
}
