// 按分句提取中文释义，保留括号内的逗号和顿号。
function splitSenses(text) {
  const parts = []
  let depth = 0
  let current = ''
  for (const ch of text) {
    if ('（(［['.includes(ch)) depth++
    if ('）)］]'.includes(ch)) depth = Math.max(0, depth - 1)
    if (depth === 0 && ',，;；'.includes(ch)) {
      parts.push(current)
      current = ''
    } else {
      current += ch
    }
  }
  parts.push(current)
  return parts
    .map((s) => s.replace(/^[\s.。]+|[\s.。]+$/g, '').trim())
    .filter(Boolean)
}

const POS = /^(?:vt|vi|v|n|a|adj|adv|ad|prep|pron|conj|num|int|interj|art|aux|abbr|pl|pref|suf|modal)\./i
const TAG = /^\[[^\]]+\]\s*/

export function cleanMeaning(translation) {
  const lines = String(translation || '')
    .replace(/\\n/g, '\n')
    .split(/\r?\n/)
    .map((s) => s.trim())
    .filter(Boolean)
  const general = lines.filter((line) => !TAG.test(line))
  const usable = general.length ? general : lines
  const selected = []
  let pos = ''

  for (const line of usable) {
    let text = line.replace(TAG, '').trim()
    while (POS.test(text)) {
      const match = text.match(POS)[0]
      if (!pos) pos = match === 'a.' ? 'adj.' : match
      text = text.slice(match.length).replace(/^[\s/、,]+/, '')
    }
    text = text.replace(/[（(]\s*[a-zA-Z-]+的(?:过去式|过去分词|现在分词|复数|第三人称|现在进行时|ing形式)[^）)]*[）)]/g, '')
    for (const sense of splitSenses(text)) {
      if (selected.includes(sense)) continue
      if (selected.length && (selected.join('，').length + sense.length + 1 > 18)) {
        return { meaning: selected.join('，'), pos, senses: selected }
      }
      selected.push(sense)
      if (selected.length === 2) {
        return { meaning: selected.join('，'), pos, senses: selected }
      }
    }
  }
  return { meaning: selected.join('，'), pos, senses: selected }
}

export function shuffle(items) {
  const result = [...items]
  for (let i = result.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1))
    ;[result[i], result[j]] = [result[j], result[i]]
  }
  return result
}

export function formatTime(seconds) {
  const s = Math.max(0, Math.floor(seconds || 0))
  return String(Math.floor(s / 60)).padStart(2, '0') + ':' + String(s % 60).padStart(2, '0')
}

export function readStorage(key, fallback) {
  try {
    const raw = localStorage.getItem(key)
    return raw ? JSON.parse(raw) ?? fallback : fallback
  } catch {
    return fallback
  }
}

export function writeStorage(key, value) {
  try {
    localStorage.setItem(key, JSON.stringify(value))
  } catch {
    // 浏览器禁用本地存储时，仍可正常游戏。
  }
}

export function conflicts(a, b) {
  if (a.id === b.id) return true
  if (a.word.toLowerCase() === b.word.toLowerCase()) return true
  if (a.language === 'ja' && b.language === 'ja' && a.reading === b.reading) return true
  return a.senses.some((x) =>
    b.senses.some((y) => x === y || (x.length >= 2 && y.length >= 2 && (x.includes(y) || y.includes(x)))),
  )
}
