import { computed, ref } from 'vue'
import { defineStore } from 'pinia'
import { scoreKey, useVocabularyStore } from './vocabulary.js'
import { conflicts, readStorage, shuffle, writeStorage } from '../utils/vocabulary.js'

const BEST_KEY = 'word-flip-best-v1'

export function isBetter(a, b) {
  if (!b) return true
  return a.moves < b.moves || (a.moves === b.moves && a.seconds < b.seconds)
}

export const useGameStore = defineStore('game', () => {
  const vocab = useVocabularyStore()
  const words = ref([])
  const cards = ref([])
  const flipped = ref([])
  const selectedCard = computed(() => cards.value.find(c => c.uid === flipped.value[0]))
  const hintVisible = ref(false)
  const hinted = ref(new Set())
  const reviewIds = ref(new Set())
  // 会话即使配对正确，也要按听到的顺序还原句子。
  const reviewWords = computed(() => words.value.filter(w => w.kind === 'phrase' || reviewIds.value.has(w.id)))
  const reviewed = ref(0)
  const firstTryCount = ref(0)
  const locked = ref(false)
  const moves = ref(0)
  const seconds = ref(0)
  const status = ref('idle') // idle, playing, reviewing, finished
  const mode = ref(null)
  const isNewRecord = ref(false)
  const saved = readStorage(BEST_KEY, {})
  const best = ref(saved && typeof saved === 'object' && !Array.isArray(saved) ? saved : {})

  let timer = null
  let flipTimeout = null
  let startedAt = null

  const matchedCount = computed(() => cards.value.filter((c) => c.matched).length / 2)
  const currentBest = computed(() => (mode.value ? best.value[mode.value.key] || null : null))

  function clearTimers() {
    clearInterval(timer)
    clearTimeout(flipTimeout)
    timer = null
    flipTimeout = null
  }

  function updateTime() {
    if (startedAt !== null) seconds.value = Math.floor((Date.now() - startedAt) / 1000)
  }

  function resetSelection() {
    flipped.value = []
    locked.value = false
    hintVisible.value = false
  }

  function resetReview() {
    hinted.value.clear()
    reviewIds.value.clear()
    reviewed.value = 0
    firstTryCount.value = 0
  }

  function toggleHint() {
    if (status.value !== 'playing' || locked.value || !selectedCard.value) return
    hintVisible.value = !hintVisible.value
    if (!hintVisible.value) return
    const id = selectedCard.value.pairId
    hinted.value.add(id)
    reviewIds.value.add(id)
  }

  async function start() {
    clearTimers()
    const lang = vocab.language
    const source = vocab.sources[lang]
    const loaded = await vocab.load(lang, source)
    const id = source === 'phrases' ? vocab.phraseSelections[lang] : vocab.selections[lang]
    const book = loaded.books.find((b) => b.id === id)
    if (!book) throw new Error('请选择一个词库')
    const count = vocab.roundSize(book)
    const pool = shuffle(vocab.bookWords(lang, book.id).filter((w) => w.meaning))
    const selected = []
    for (const w of pool) {
      if (!selected.some((s) => conflicts(s, w))) selected.push(w)
      if (selected.length === count) break
    }
    if (selected.length < count) throw new Error('当前词库中可用的单词不足')

    clearTimers()
    words.value = selected
    cards.value = shuffle(
      selected.flatMap((w) => [
        { uid: w.id + '-word', pairId: w.id, type: 'word', word: w, open: false, matched: false },
        { uid: w.id + '-meaning', pairId: w.id, type: 'meaning', word: w, open: false, matched: false },
      ]),
    )
    mode.value = {
      key: scoreKey(lang, book.id, count, vocab.faceUp),
      faceUp: vocab.faceUp,
      language: lang,
      bookId: book.id,
      title: book.title,
      kind: source === 'phrases' ? 'phrase' : 'word',
      scene: book.scene || null,
      pairs: count,
    }
    resetSelection()
    resetReview()
    moves.value = 0
    seconds.value = 0
    startedAt = null
    isNewRecord.value = false
    status.value = 'playing'
  }

  function finishBoard() {
    updateTime()
    clearTimers()
    startedAt = null
    if (reviewWords.value.length) status.value = 'reviewing'
    else finish()
  }

  function advanceReview(firstTry) {
    if (status.value !== 'reviewing') return
    if (firstTry) firstTryCount.value++
    reviewed.value++
    if (reviewed.value === reviewWords.value.length) finish()
  }

  function finish() {
    status.value = 'finished'
    const result = { moves: moves.value, seconds: seconds.value }
    if (!hinted.value.size && isBetter(result, best.value[mode.value.key])) {
      best.value = { ...best.value, [mode.value.key]: result }
      isNewRecord.value = true
      writeStorage(BEST_KEY, best.value)
    }
  }

  function flip(uid) {
    if (status.value !== 'playing' || locked.value) return
    const card = cards.value.find((c) => c.uid === uid)
    if (!card || card.matched) return
    const first = selectedCard.value
    if (mode.value.faceUp && first?.type === card.type) {
      // 明牌可以试听、换选或取消同类卡片，选了两种牌才算一步。
      first.open = false
      resetSelection()
      if (first === card) return
    }
    if (card.open) return

    if (startedAt === null) {
      startedAt = Date.now()
      timer = setInterval(updateTime, 250)
    }
    card.open = true
    flipped.value.push(card.uid)
    if (flipped.value.length < 2) return

    moves.value++
    const [a, b] = flipped.value.map((id) => cards.value.find((c) => c.uid === id))
    if (a.pairId === b.pairId) {
      a.matched = true
      b.matched = true
      resetSelection()
      if (cards.value.every((c) => c.matched)) finishBoard()
    } else {
      // 经典模式可能只是没记住位置；明牌选错才加入词义复习。
      if (mode.value.faceUp) reviewIds.value.add(a.pairId)
      locked.value = true
      flipTimeout = setTimeout(() => {
        b.open = false
        if (mode.value.faceUp) {
          flipped.value = [a.uid]
          locked.value = false
        } else {
          a.open = false
          resetSelection()
        }
        flipTimeout = null
      }, 900)
    }
  }

  function quit() {
    clearTimers()
    startedAt = null
    status.value = 'idle'
    cards.value = []
    words.value = []
    resetSelection()
    resetReview()
  }

  return {
    words, cards, flipped, locked, moves, seconds, status, mode,
    selectedCard, hintVisible, hinted, reviewWords, reviewed, firstTryCount, toggleHint, advanceReview,
    isNewRecord, best, matchedCount, currentBest,
    start, flip, quit,
  }
})
