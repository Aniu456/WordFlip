import { en, ja } from '../data/sceneNotes.js'
import { phraseParts } from './phraseParts.js'

// 按各自的语序显示原句。标点、空格和译文补出的词留在原位，不强行对齐。
function segments(line, fragments) {
  // 从左向右消费完整片段，避免把冠词 a 错配到 have 中的 a。
  const remaining = fragments.sort((a, b) => b.text.length - a.text.length)
  const result = []
  let offset = 0
  for (let start = 0; start < line.length;) {
    const index = remaining.findIndex(({ text }) => text && line.startsWith(text, start))
    if (index < 0) {
      start++
      continue
    }
    if (start > offset) result.push({ text: line.slice(offset, start) })
    const [token] = remaining.splice(index, 1)
    result.push(token)
    start += token.text.length
    offset = start
  }
  if (remaining.length) return null
  if (offset < line.length) result.push({ text: line.slice(offset) })
  return result
}

export function alignment(word) {
  if (word.kind !== 'phrase') return null
  const notes = word.language === 'ja' ? ja : en
  const note = word.note ?? notes[word.id.replace(/^(en|ja)-phrase-/, '')]
  if (!note) return null
  const parts = note.split?.split('|') ?? phraseParts(word.word).map(part => part.text)
  if (parts.length !== note.pairs.length || parts.join(word.language === 'ja' ? '' : ' ') !== word.word) return null
  const groups = parts.map((part, i) => ({
    original: part.replace(/[?!.,、。！？]+$/u, ''),
    translations: [note.pairs[i]].flat().filter(Boolean),
  }))
  const original = segments(word.word, groups.map(({ original: text }, group) => ({ text, group })))
  const translation = segments(word.meaning, groups.flatMap(({ translations }, group) =>
    translations.map(text => ({ text, group })),
  ))
  if (!original || !translation) return null
  return { groups, original, translation, title: note.title, explanation: note.explanation }
}
