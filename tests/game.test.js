import assert from 'node:assert/strict'
import test from 'node:test'
import { createPinia, setActivePinia } from 'pinia'
import { nextTick } from 'vue'
import { useGameStore } from '../src/stores/game.js'
import { useVocabularyStore } from '../src/stores/vocabulary.js'

async function startRound(t, { faceUp = true, phrase = false } = {}) {
  const storage = new Map([['word-flip-best-v1', '{"en:cet4:6":{"moves":10,"seconds":40}}']])
  const original = Object.getOwnPropertyDescriptor(globalThis, 'localStorage')
  Object.defineProperty(globalThis, 'localStorage', {
    configurable: true,
    value: { getItem: key => storage.get(key), setItem: (key, value) => storage.set(key, value) },
  })
  t.after(() => {
    if (original) Object.defineProperty(globalThis, 'localStorage', original)
    else delete globalThis.localStorage
  })
  t.mock.timers.enable({ apis: ['setTimeout', 'setInterval', 'Date'] })
  setActivePinia(createPinia())
  const vocab = useVocabularyStore()
  const game = useGameStore()
  t.after(() => game.quit())
  vocab.pairs = 6
  vocab.faceUp = faceUp
  if (phrase) vocab.sources.en = 'phrases'
  const kind = phrase ? 'phrase' : 'word'
  vocab.data[vocab.activeKey] = {
    books: [{ id: vocab.bookId, count: 6, kind }],
    words: Array.from({ length: 6 }, (_, i) => ({
      id: `id-${i}`, word: `word${i}`, meaning: `词${i}`, senses: [`词${i}`],
      language: 'en', books: ['cet4'], category: 'restaurant', kind,
    })),
  }
  await game.start()
  return { game, vocab, storage }
}

function matchAll(game) {
  for (const word of game.words) {
    game.flip(word.id + '-word')
    game.flip(word.id + '-meaning')
  }
}

test('明牌允许换选和取消，配错保留第一张，重复求助的词只复习一次', async t => {
  const { game, vocab, storage } = await startRound(t)
  assert.equal(game.mode.key, 'en:cet4:6:open')
  assert.equal(game.mode.key, vocab.modeKey)
  assert.equal(game.currentBest, null)
  assert.equal(JSON.parse(storage.get('word-flip-preferences')).faceUp, true)
  game.flip('id-0-word')
  game.flip('id-1-word')
  assert.equal(game.selectedCard.uid, 'id-1-word')
  game.flip('id-1-word')
  assert.equal(game.selectedCard, undefined)
  assert.equal(game.moves, 0)
  game.flip('id-0-word')
  game.flip('id-1-meaning')
  assert.equal(game.locked, true)
  game.toggleHint()
  game.flip('id-0-meaning')
  assert.equal(game.hintVisible, false)
  assert.equal(game.moves, 1)
  t.mock.timers.tick(900)
  assert.equal(game.selectedCard.uid, 'id-0-word')
  assert.equal(game.locked, false)
  game.toggleHint()
  game.toggleHint()
  game.toggleHint()
  assert.equal(game.hintVisible, true)
  game.flip('id-0-meaning')
  assert.equal(game.hintVisible, false)
  game.flip('id-2-meaning')
  game.toggleHint()
  game.flip('id-2-word')
  matchAll(game)
  assert.equal(game.moves, 7)
  assert.equal(game.status, 'reviewing')
  assert.deepEqual(game.reviewWords.map(w => w.id).sort(), ['id-0', 'id-2'])
  game.advanceReview(false)
  game.advanceReview(true)
  assert.equal(game.status, 'finished')
  assert.equal(game.firstTryCount, 1)
  assert.equal(game.currentBest, null)
  assert.equal(game.best['en:cet4:6'].moves, 10)
  await game.start()
  assert.equal(game.reviewWords.length, 0)
  assert.equal(game.reviewed, 0)
  assert.equal(game.hinted.size, 0)
  assert.equal(game.firstTryCount, 0)
})

test('两种玩法成绩独立，经典局配错两张都盖回，无提示直接结算', async t => {
  const { game, vocab } = await startRound(t, { faceUp: false })
  assert.equal(game.currentBest.moves, 10)
  assert.equal(game.mode.key, 'en:cet4:6')
  game.flip('id-0-word')
  game.flip('id-0-word')
  assert.equal(game.moves, 0)
  game.flip('id-1-word')
  t.mock.timers.tick(900)
  assert.ok(!game.cards.some(c => c.open))
  matchAll(game)
  assert.equal(game.status, 'finished')
  assert.equal(game.currentBest.moves, 7)
  vocab.faceUp = true
  await game.start()
  matchAll(game)
  assert.equal(game.status, 'finished')
  assert.equal(game.currentBest.moves, 6)
  assert.equal(game.best['en:cet4:6'].moves, 7)
})

test('明牌配错自动复习，重开或退出会取消未完成的翻牌计时', async t => {
  const { game } = await startRound(t)
  game.flip('id-1-meaning')
  game.flip('id-2-word')
  assert.equal(game.reviewWords[0].id, 'id-1')
  await game.start()
  game.flip('id-3-word')
  t.mock.timers.tick(1500)
  assert.equal(game.selectedCard.uid, 'id-3-word')
  assert.equal(game.reviewWords.length, 0)
  game.flip('id-4-meaning')
  game.quit()
  t.mock.timers.tick(1500)
  assert.equal(game.status, 'idle')
  assert.deepEqual(game.flipped, [])
  assert.equal(game.reviewWords.length, 0)
})

test('经典会话全对也要复习所有句子，复习不计时，完成后才记录成绩', async t => {
  const { game } = await startRound(t, { faceUp: false, phrase: true })
  game.flip('id-0-word')
  t.mock.timers.tick(2600)
  game.flip('id-0-meaning')
  matchAll(game)
  assert.equal(game.status, 'reviewing')
  assert.equal(game.reviewWords.length, 6)
  assert.equal(game.currentBest, null)
  t.mock.timers.tick(60000)
  assert.equal(game.seconds, 2)
  for (let i = 0; i < 6; i++) game.advanceReview(i !== 0)
  game.advanceReview(true)
  await nextTick()
  assert.equal(game.reviewed, 6)
  assert.equal(game.firstTryCount, 5)
  assert.equal(game.status, 'finished')
  assert.deepEqual(game.currentBest, { moves: 6, seconds: 2 })
})
