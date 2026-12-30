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
  assert.equal(words.length, 600)
  assert.equal(new Set(words.map(w => w.id)).size, words.length)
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

function createVocab(t) {
  const original = Object.getOwnPropertyDescriptor(globalThis, 'localStorage')
  Object.defineProperty(globalThis, 'localStorage', { value: { getItem: () => null, setItem() {} }, configurable: true })
  t.after(() => {
    if (original) Object.defineProperty(globalThis, 'localStorage', original)
    else delete globalThis.localStorage
  })
  setActivePinia(createPinia())
  const vocab = useVocabularyStore()
  vocab.data['en-phrases'] = en
  vocab.data['ja-phrases'] = ja
  return vocab
}

test('日常场景不含演讲例句，各场景均能按顺序点读和完成挑战难度', t => {
  const vocab = createVocab(t)
  for (const lang of ['en', 'ja']) {
    const words = vocab.bookWords(lang, 'scene-all')
    assert.equal(words.length, 240)
    assert.equal(new Set(words.map(w => w.category)).size, 18)
    for (const book of vocab.data[lang + '-phrases'].books.filter(b => !b.talk && b.scene !== 'all')) {
      const pool = vocab.bookWords(lang, book.id)
      assert.ok([10, 20].includes(book.count))
      assert.deepEqual(pool.map(w => w.order), Array.from({ length: book.count }, (_, i) => i + 1))
      for (const w of pool) {
        if (lang === 'ja') assert.match(w.romaji, /^[A-Za-z]/)
        assert.doesNotMatch(w.soundHint, /[?ぁ-ヿ]/u)
        for (const other of pool.filter(o => o.id !== w.id)) {
          assert.equal(conflicts(w, other), false, w.id + ' / ' + other.id)
        }
      }
    }
  }
})

test('演讲例句单独分组，三个难度都可完成，任意两句都可组出拼句干扰项', t => {
  const vocab = createVocab(t)
  assert.equal(ja.books.filter(b => b.talk).length, 0)
  const lessons = en.books.filter(b => b.talk)
  assert.equal(lessons.length, 6)
  for (const book of lessons) {
    assert.deepEqual([6, 8, 12].map(n => vocab.roundSize(book, n)), [6, 8, 12])
    const words = vocab.bookWords('en', book.id)
    assert.equal(words.length, 20)
    for (const w of words) {
      assert.match(w.soundHint, /\p{Script=Han}/u)
      for (const other of words.filter(o => o.id !== w.id)) {
        assert.equal(conflicts(w, other), false, w.id + ' / ' + other.id)
        const question = makeQuestion(w, [w, other])
        assert.ok(question.answer.length >= 2)
        assert.ok(new Set(question.choices).size >= 3)
        assert.ok(question.parts.every(p => p.gloss))
      }
    }
  }
})

test('场景会话和 TED 演讲分别记住选择，来回切换时互不覆盖', t => {
  const vocab = createVocab(t)
  vocab.sources.en = 'phrases'
  vocab.selectBook('scene-cafe')
  vocab.selectBook('scene-ted-voice')
  assert.equal(vocab.lastLesson('daily'), 'scene-cafe')
  vocab.selectBook(vocab.lastLesson('daily'))
  assert.equal(vocab.currentBook.scene, 'cafe')
  assert.equal(vocab.lastLesson('ted'), 'scene-ted-voice')
})
