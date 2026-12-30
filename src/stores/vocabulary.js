import { computed, ref, shallowReactive, watch } from 'vue'
import { defineStore } from 'pinia'
import { cleanMeaning, readStorage, writeStorage } from '@/utils/vocabulary'

export const difficulties = [
  { pairs: 6, label: '简单', description: '12 张卡片' },
  { pairs: 8, label: '普通', description: '16 张卡片' },
  { pairs: 12, label: '挑战', description: '24 张卡片' },
]

const files = { en: 'wordbooks.json', ja: 'japanese.json' }

function normalize(data, language) {
  if (!Array.isArray(data.words)) throw new Error('词库格式不正确')
  if (language === 'en') {
    if (!Array.isArray(data.books)) throw new Error('词库格式不正确')
    const words = data.words.map((w) => ({
      id: 'en-' + w.id,
      language: 'en',
      word: w.word,
      reading: (w.phonetic || '').replace(/ә/g, 'ə'),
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
  const selections = ref({
    en: saved.selections?.en || 'cet4',
    ja: saved.selections?.ja || 'all',
  })
  const pairs = ref([6, 8, 12].includes(saved.pairs) ? saved.pairs : 8)
  const data = shallowReactive({ en: null, ja: null })
  const loading = ref({ en: false, ja: false })
  const errors = ref({ en: '', ja: '' })
  const pending = {}

  const books = computed(() => data[language.value]?.books || [])
  const bookId = computed(() => selections.value[language.value])
  const currentBook = computed(() => books.value.find((b) => b.id === bookId.value))
  const modeKey = computed(() => [language.value, bookId.value, pairs.value].join(':'))

  async function load(lang = language.value) {
    if (data[lang]) return data[lang]
    if (pending[lang]) return pending[lang]
    loading.value[lang] = true
    errors.value[lang] = ''
    pending[lang] = (async () => {
      try {
        const response = await fetch(import.meta.env.BASE_URL + 'data/' + files[lang])
        if (!response.ok) throw new Error('HTTP ' + response.status)
        const result = normalize(await response.json(), lang)
        data[lang] = result
        if (!result.books.some((b) => b.id === selections.value[lang])) {
          selections.value[lang] = result.books[0]?.id || ''
        }
        return result
      } catch (error) {
        errors.value[lang] = '词库加载失败，请检查网络连接后重试。'
        throw error
      } finally {
        loading.value[lang] = false
        delete pending[lang]
      }
    })()
    return pending[lang]
  }

  function bookWords(lang, id) {
    const words = data[lang]?.words || []
    if (lang === 'en') return words.filter((w) => w.books.includes(id))
    return id === 'all' ? words : words.filter((w) => w.category === id)
  }

  function selectBook(id) {
    selections.value[language.value] = id
  }

  watch(
    [language, selections, pairs],
    () => writeStorage('word-flip-preferences', {
      language: language.value,
      selections: selections.value,
      pairs: pairs.value,
    }),
    { deep: true },
  )

  return {
    language, selections, pairs, data, loading, errors,
    books, bookId, currentBook, modeKey,
    load, bookWords, selectBook,
  }
})
