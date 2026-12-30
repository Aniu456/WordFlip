import { mkdirSync, readdirSync, readFileSync, statSync, writeFileSync } from 'node:fs'
import { join } from 'node:path'
import { fileURLToPath } from 'node:url'
import { unzipSync } from 'fflate'

const packages = fileURLToPath(new URL('../audio/', import.meta.url))
const clips = fileURLToPath(new URL('../public/audio/clips/', import.meta.url))

// ZIP 只用于仓库存储。开发和构建都提供独立 MP3，点读无需下载整包。
export function* audioPacks(only) {
  for (const name of readdirSync(packages).filter(name => name.endsWith('.zip') && (!only || name === only))) {
    const path = join(packages, name)
    const files = unzipSync(readFileSync(path))
    yield { name: name.slice(0, -4), files, mtime: statSync(path).mtimeMs }
  }
}

export function prepareAudio(only) {
  mkdirSync(clips, { recursive: true })
  for (const { files, mtime } of audioPacks(only)) {
    for (const [name, bytes] of Object.entries(files)) {
      if (!/^(en|ja)-[a-z0-9 .-]+\.mp3$/.test(name)) throw new Error(`无效音频文件名：${name}`)
      const file = join(clips, name)
      const saved = statSync(file, { throwIfNoEntry: false })
      if (saved?.size === bytes.length && saved.mtimeMs >= mtime) continue
      writeFileSync(file, bytes)
    }
  }
}
