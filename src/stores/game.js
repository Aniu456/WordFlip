import { computed, ref } from 'vue'
import { defineStore } from 'pinia'
import { useVocabularyStore } from './vocabulary'
import { conflicts, readStorage, shuffle, writeStorage } from '@/utils/vocabulary'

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
  const locked = ref(false)
  const moves = ref(0)
  const seconds = ref(0)
  const status = ref('idle') // idle, playing, finished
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
      key: [lang, book.id, count].join(':'),
      language: lang,
      bookId: book.id,
      title: book.title,
      kind: source === 'phrases' ? 'phrase' : 'word',
      scene: book.scene || null,
      pairs: count,
    }
    flipped.value = []
    locked.value = false
    moves.value = 0
    seconds.value = 0
    startedAt = null
    isNewRecord.value = false
    status.value = 'playing'
  }

  function finish() {
    updateTime()
    clearTimers()
    startedAt = null
    status.value = 'finished'
    const result = { moves: moves.value, seconds: seconds.value }
    if (isBetter(result, best.value[mode.value.key])) {
      best.value = { ...best.value, [mode.value.key]: result }
      isNewRecord.value = true
      writeStorage(BEST_KEY, best.value)
    }
  }

  function flip(uid) {
    if (status.value !== 'playing' || locked.value) return
    const card = cards.value.find((c) => c.uid === uid)
    if (!card || card.open || card.matched) return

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
      flipped.value = []
      if (cards.value.every((c) => c.matched)) finish()
    } else {
      locked.value = true
      flipTimeout = setTimeout(() => {
        a.open = false
        b.open = false
        flipped.value = []
        locked.value = false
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
    flipped.value = []
    locked.value = false
  }

  return {
    words, cards, flipped, locked, moves, seconds, status, mode,
    isNewRecord, best, matchedCount, currentBest,
    start, flip, quit,
  }
})
