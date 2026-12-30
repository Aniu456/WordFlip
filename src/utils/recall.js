import { phraseParts, tileText } from './phraseParts.js'
import { shuffle } from './vocabulary.js'

export function matchesAnswer(picked, answer) {
  return picked.length === answer.length && answer.every((text, i) => text === picked[i])
}

export function mixChoices(choices, answer, previous = []) {
  const mixed = shuffle(choices)
  // 重试时移动答案，拼句也不能让玩家照着从左到右点完。
  if (answer.length === 1) {
    const index = mixed.indexOf(answer[0])
    if (index === previous.indexOf(answer[0])) mixed.push(mixed.shift())
  } else {
    // 每题至少三个不同选项；至多两种排列需要避开。
    for (let i = 0; i < 2; i++) {
      if (!matchesAnswer(mixed.slice(0, answer.length), answer) && !matchesAnswer(mixed, previous)) break
      mixed.push(mixed.shift())
    }
  }
  return mixed
}

export function reviewParts(word) {
  if (word.kind !== 'phrase') return []
  if (!word.note) return phraseParts(word.word)
  return word.note.split.split('|').map((text, i) => ({
    text, gloss: [word.note.pairs[i]].flat().join('…') || '中文常省略',
  }))
}

export function sentenceRound(words, count) {
  // 独立拼句只出能拆成两段以上的题，不穿插选释义。
  return shuffle(words.filter(word => reviewParts(word).length > 1)).slice(0, count)
}

export function makeQuestion(word, words) {
  const parts = reviewParts(word)
  const others = shuffle(words.filter(w => w.id !== word.id))
  if (parts.length < 2) {
    const answer = [word.meaning]
    const choices = [word.meaning, ...others.slice(0, 2).map(w => w.meaning)]
    return { parts: [], answer, choices: mixChoices(choices, answer) }
  }

  const answer = parts.map(part => tileText(part.text))
  const choices = [...answer]
  if (parts.length === 2) {
    // 只有两段时，单纯反转就能猜中。多放一个来自本局的片段。
    const extra = others.flatMap(reviewParts)
      .map(part => tileText(part.text)).find(text => !answer.includes(text))
    if (extra) choices.push(extra)
  }
  return { parts, answer, choices: mixChoices(choices, answer) }
}
