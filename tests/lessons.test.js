import assert from 'node:assert/strict'
import test from 'node:test'
import { createPinia, setActivePinia } from 'pinia'
import english from '../public/data/phrases-en.json' with { type: 'json' }
import japanese from '../public/data/phrases-ja.json' with { type: 'json' }
import { normalizePhrases, useVocabularyStore } from '../src/stores/vocabulary.js'
import { alignment } from '../src/utils/alignment.js'
import { makeQuestion } from '../src/utils/recall.js'
import { conflicts } from '../src/utils/vocabulary.js'

const en = normalizePhrases(english, 'en')
const ja = normalizePhrases(japanese, 'ja')

test('所有会话与原创例句均有双语分段和语法，逐字保留两边自然语序及标点', () => {
  const words = [...en.words, ...ja.words]
  assert.equal(new Set(words.map(w => w.id)).size, 144)
  for (const word of words) {
    const note = alignment(word)
    assert.ok(note, word.id)
    assert.ok(note.title)
    assert.match(note.explanation, /\p{Script=Han}/u)
    assert.equal(note.original.map(t => t.text).join(''), word.word)
    assert.equal(note.translation.map(t => t.text).join(''), word.meaning)
    assert.deepEqual(note.original.filter(t => t.group !== undefined).map(t => t.group), note.groups.map((_, i) => i))
    assert.ok(note.groups.length <= 4)
    for (const t of note.translation) {
      if (t.group === undefined) {
        assert.match(t.text, /^(?:[，。、！？”\s]|列车|您|了)*$/u, word.id)
      } else {
        assert.ok(note.groups[t.group].translations.includes(t.text))
      }
    }
  }
})

test('预订句把冠词独立出来，译文分散的“您有…吗”与同一个意群对应', () => {
  const note = alignment(en.words[0])
  assert.deepEqual(note.groups, [
    { original: 'Welcome', translations: ['欢迎'] },
    { original: 'Do you have', translations: ['您有', '吗'] },
    { original: 'a', translations: [] },
    { original: 'reservation', translations: ['预订'] },
  ])
  assert.match(note.title, /不定冠词/)
  assert.deepEqual(note.translation.filter(t => t.group === 1).map(t => t.text), ['您有', '吗'])
  assert.equal(alignment({ ...en.words[0], word: 'Changed.' }), null)
  assert.equal(alignment({ ...en.words[0], meaning: '译文已更新' }), null)
})

test('英文时间短语和日语助词按意义对应，重复的“一下”匹配到正确位置', () => {
  const time = alignment(en.words.find(w => w.word === 'Breakfast starts at seven.'))
  assert.deepEqual(time.translation.filter(t => t.group !== undefined).map(t => t.group), [0, 2, 1])
  const particle = alignment(ja.words.find(w => w.id === 'ja-phrase-restaurant-05'))
  assert.deepEqual(particle.groups[1], { original: 'を', translations: [] })
  const repeated = alignment(ja.words.find(w => w.id === 'ja-phrase-directions-01'))
  assert.deepEqual(repeated.translation.filter(t => t.group !== undefined).map(t => t.group), [0, 2, 1, 2])
})

test('演讲例句单独分组，三个难度都可完成，最小牌组也可组出拼句干扰项', t => {
  const original = Object.getOwnPropertyDescriptor(globalThis, 'localStorage')
  Object.defineProperty(globalThis, 'localStorage', { value: { getItem: () => null }, configurable: true })
  t.after(() => {
    if (original) Object.defineProperty(globalThis, 'localStorage', original)
    else delete globalThis.localStorage
  })
  setActivePinia(createPinia())
  const vocab = useVocabularyStore()
  vocab.data['en-phrases'] = en
  vocab.data['ja-phrases'] = ja
  assert.equal(vocab.bookWords('en', 'scene-all').length, 60)
  assert.equal(vocab.bookWords('ja', 'scene-all').length, 60)
  assert.equal(ja.books.filter(b => b.talk).length, 0)
  const lessons = en.books.filter(b => b.talk)
  assert.equal(lessons.length, 6)
  for (const book of lessons) {
    assert.deepEqual([6, 8, 12].map(n => vocab.roundSize(book, n)), [2, 3, 4])
    const words = vocab.bookWords('en', book.id)
    assert.equal(words.length, 4)
    for (const w of words) {
      assert.match(w.soundHint, /\p{Script=Han}/u)
      for (const other of words.filter(o => o.id !== w.id)) {
        assert.equal(conflicts(w, other), false)
        const question = makeQuestion(w, [w, other])
        assert.ok(question.answer.length >= 2)
        assert.ok(new Set(question.choices).size >= 3)
        assert.ok(question.parts.every(p => p.gloss))
      }
    }
  }
})
