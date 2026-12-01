/* dist/index.html + 번들 JS/CSS 를 하나의 실행 파일로 묶습니다.
   → downloads/winekorea-3d-demo.html (메일·카톡 첨부, 오프라인 실행 가능) */
import fs from 'node:fs'
import path from 'node:path'

const root = path.resolve(import.meta.dirname, '..')
const dist = path.join(root, 'dist')
let html = fs.readFileSync(path.join(dist, 'index.html'), 'utf8')

// CSS 인라인
html = html.replace(/<link[^>]+href="([^"]+\.css)"[^>]*>/g, (m, href) => {
  const file = path.join(dist, href.replace(/^\.?\//, ''))
  if (!fs.existsSync(file)) return m
  return `<style>\n${fs.readFileSync(file, 'utf8')}\n</style>`
})

// JS 인라인 (module)
html = html.replace(/<script([^>]*?)src="([^"]+\.js)"([^>]*)><\/script>/g, (m, pre, src, post) => {
  const file = path.join(dist, src.replace(/^\.?\//, ''))
  if (!fs.existsSync(file)) return m
  const code = fs.readFileSync(file, 'utf8').replace(/<\/script>/g, '<\\/script>')
  return `<script${pre}${post}>\n${code}\n</script>`
})

const outDir = path.join(root, '..', '..', 'downloads')
fs.mkdirSync(outDir, { recursive: true })
const out = path.join(outDir, 'winekorea-3d-demo.html')
fs.writeFileSync(out, html)
fs.writeFileSync(path.join(dist, 'winekorea-3d-demo.html'), html)

const kb = Math.round(fs.statSync(out).size / 1024)
console.log(`single-file: ${out} (${kb} KB)`)
