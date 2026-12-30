import { computed, ref, shallowReactive, watch } from 'vue'
import { defineStore } from 'pinia'
import { cleanMeaning, readStorage, writeStorage } from '../utils/vocabulary.js'
import { englishHint } from '../utils/englishHint.js'
import { japaneseHint } from '../utils/japaneseHint.js'
import { talks } from '../data/talks.js'

export const difficulties = [
  { pairs: 6, label: '简单' },
  { pairs: 8, label: '普通' },
  { pairs: 12, label: '挑战' },
]

const files = {
  en: 'wordbooks.json',
  ja: 'japanese.json',
  'en-phrases': 'phrases-en.json',
  'ja-phrases': 'phrases-ja.json',
}

export function sourceKey(lang, source = 'words') {
  return source === 'phrases' ? lang + '-phrases' : lang
}

export function scoreKey(language, book, count, faceUp) {
  // 保留旧版翻牌成绩的键。
  return [language, book, count].join(':') + (faceUp ? ':open' : '')
}

export function normalizePhrases(data, language) {
  if (!Array.isArray(data.scenes) || !Array.isArray(data.phrases)) {
    throw new Error('会话数据格式不正确')
  }
  const lessons = language === 'en' ? talks : []
  return {
    words: data.phrases.map((p) => ({
      id: p.id,
      kind: 'phrase',
      language,
      word: p.text,
      reading: language === 'ja' ? p.kana : '',
      romaji: p.romaji || '',
      soundHint: p.soundHint,
      speaker: p.speaker,
      note: p.note,
      order: p.order,
      category: p.scene,
      speech: language === 'ja' ? p.kana : p.text,
      meaning: p.meaning,
      senses: [p.meaning],
      pos: '',
    })).concat(lessons.flatMap(talk => talk.words.map((word, index) => ({
      ...word, order: index + 1, category: 'ted-' + talk.id, senses: [word.meaning],
    })))),
    books: [
      ...data.scenes.map((s) => ({
        id: 'scene-' + s.id,
        scene: s.id,
        title: s.title,
        subtitle: '',
        description: s.description,
        kind: 'phrase',
        count: data.phrases.filter((p) => p.scene === s.id).length,
      })),
      {
        id: 'scene-all',
        scene: 'all',
        title: '全部场景',
        subtitle: '',
        description: '混合练习所有场景的会话用语',
        kind: 'phrase',
        count: data.phrases.length,
      },
      ...lessons.map(talk => ({
        id: 'scene-ted-' + talk.id, scene: 'ted-' + talk.id, title: talk.topic,
        kind: 'phrase', count: talk.words.length, talk,
      })),
    ],
  }
}

function normalize(data, language) {
  if (!Array.isArray(data.words)) throw new Error('词库格式不正确')
  if (language === 'en') {
    if (!Array.isArray(data.books)) throw new Error('词库格式不正确')
    const words = data.words.map((w) => ({
      id: 'en-' + w.id,
      language: 'en',
      word: w.word,
      reading: (w.phonetic || '').replace(/ә/g, 'ə'),
      soundHint: englishHint(w.word, w.phonetic),
      romaji: '',
      speech: w.word,
      books: w.books,
      ...cleanMeaning(w.translation),
    }))
    return {
      words,
      books: data.books.map((b) => ({
        id: b.id,
        title: b.title,
        subtitle: b.subtitle,
        count: words.filter((w) => w.books.includes(b.id)).length,
      })),
    }
  }
  if (!Array.isArray(data.categories)) throw new Error('词库格式不正确')
  return {
    words: data.words.map((w) => ({
      id: w.id,
      language: 'ja',
      word: w.word,
      reading: w.kana,
      romaji: w.romaji,
      soundHint: japaneseHint(w.kana),
      speech: w.kana,
      meaning: w.meaning,
      senses: [w.meaning],
      pos: '',
      category: w.category,
    })),
    books: [
      { id: 'all', title: '全部单词', subtitle: '所有分类', count: data.words.length },
      ...data.categories.map((c) => ({
        id: c.id,
        title: c.title,
        subtitle: '',
        count: data.words.filter((w) => w.category === c.id).length,
      })),
    ],
  }
}

export const useVocabularyStore = defineStore('vocabulary', () => {
  const saved = readStorage('word-flip-preferences', {}) || {}
  const language = ref(saved.language === 'ja' ? 'ja' : 'en')
  const sources = ref({
    en: saved.sources?.en === 'phrases' ? 'phrases' : 'words',
    ja: saved.sources?.ja === 'phrases' ? 'phrases' : 'words',
  })
  const phraseSelections = ref({
    en: saved.phraseSelections?.en || 'scene-restaurant',
    ja: saved.phraseSelections?.ja || 'scene-restaurant',
  })
  // 兼容旧版只保存最后一个主题的偏好。
  const lessonHistory = ref({
    daily: saved.lessonHistory?.daily || 'scene-restaurant',
    ted: saved.lessonHistory?.ted || 'scene-ted-' + talks[0].id,
  })
  watch(() => phraseSelections.value.en, id => {
    lessonHistory.value[id.startsWith('scene-ted-') ? 'ted' : 'daily'] = id
  }, { immediate: true, flush: 'sync' })

  function lastLesson(type) {
    const id = lessonHistory.value[type]
    const books = data['en-phrases']?.books
    if (!books || books.some(b => b.id === id && !!b.talk === (type === 'ted'))) return id
    return books.find(b => !!b.talk === (type === 'ted')).id
  }
  const hints = ref({
    soundHint: saved.hints?.soundHint !== false,
    romaji: saved.hints?.romaji !== false,
    aligned: saved.hints?.aligned !== false,
  })
  const selections = ref({
    en: saved.selections?.en || 'cet4',
    ja: saved.selections?.ja || 'all',
  })
  const pairs = ref([6, 8, 12].includes(saved.pairs) ? saved.pairs : 8)
  const faceUp = ref(saved.faceUp === true)
  const data = shallowReactive({ en: null, ja: null, 'en-phrases': null, 'ja-phrases': null })
  const loading = ref({ en: false, ja: false, 'en-phrases': false, 'ja-phrases': false })
  const errors = ref({ en: '', ja: '', 'en-phrases': '', 'ja-phrases': '' })
  const pending = {}

  const isPhrases = computed(() => sources.value[language.value] === 'phrases')
  const activeKey = computed(() => sourceKey(language.value, sources.value[language.value]))
  const books = computed(() => data[activeKey.value]?.books || [])
  const bookId = computed(() =>
    isPhrases.value
      ? phraseSelections.value[language.value]
      : selections.value[language.value],
  )
  const currentBook = computed(() => books.value.find((b) => b.id === bookId.value))

  function roundSize(book, requested = pairs.value) {
    return book?.kind === 'phrase' ? Math.min(requested, book.count) : requested
  }
  const activePairs = computed(() => roundSize(currentBook.value))
  const modeKey = computed(() => scoreKey(language.value, bookId.value, activePairs.value, faceUp.value))

  async function load(lang = language.value, source = 'words') {
    const key = sourceKey(lang, source)
    if (data[key]) return data[key]
    if (pending[key]) return pending[key]
    loading.value[key] = true
    errors.value[key] = ''
    pending[key] = (async () => {
      try {
        const response = await fetch(import.meta.env.BASE_URL + 'data/' + files[key])
        if (!response.ok) throw new Error('HTTP ' + response.status)
        const json = await response.json()
        const result = source === 'phrases' ? normalizePhrases(json, lang) : normalize(json, lang)
        data[key] = result
        const target = source === 'phrases' ? phraseSelections : selections
        if (!result.books.some((b) => b.id === target.value[lang])) {
          target.value[lang] = result.books[0]?.id || ''
        }
        return result
      } catch (error) {
        errors.value[key] = '词库加载失败，请检查网络连接后重试。'
        throw error
      } finally {
        loading.value[key] = false
        delete pending[key]
      }
    })()
    return pending[key]
  }

  function bookWords(lang, id) {
    if (id.startsWith('scene-')) {
      const words = data[sourceKey(lang, 'phrases')]?.words || []
      return words.filter(w => id === 'scene-all' ? !w.category.startsWith('ted-') : 'scene-' + w.category === id)
    }
    const words = data[lang]?.words || []
    if (lang === 'en') return words.filter((w) => w.books.includes(id))
    return id === 'all' ? words : words.filter((w) => w.category === id)
  }

  function selectBook(id) {
    const target = isPhrases.value ? phraseSelections : selections
    target.value[language.value] = id
  }

  watch(
    [language, selections, pairs, faceUp, sources, phraseSelections, lessonHistory, hints],
    () => writeStorage('word-flip-preferences', {
      language: language.value,
      selections: selections.value,
      pairs: pairs.value,
      faceUp: faceUp.value,
      sources: sources.value,
      phraseSelections: phraseSelections.value,
      lessonHistory: lessonHistory.value,
      hints: hints.value,
    }),
    { deep: true },
  )

  return {
    language, selections, pairs, faceUp, data, loading, errors,
    books, bookId, currentBook, modeKey,
    sources, phraseSelections, hints, isPhrases, activeKey, activePairs, roundSize,
    load, bookWords, selectBook, lastLesson,
  }
})
