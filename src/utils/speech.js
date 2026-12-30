import { ref } from 'vue'

const supported =
  typeof window !== 'undefined' &&
  'speechSynthesis' in window &&
  'SpeechSynthesisUtterance' in window

export const speechSupported = supported
export const speechError = ref('')
const voices = ref([])

function refreshVoices() {
  if (supported) voices.value = window.speechSynthesis.getVoices()
}

if (supported) {
  refreshVoices()
  if (window.speechSynthesis.addEventListener) {
    window.speechSynthesis.addEventListener('voiceschanged', refreshVoices)
  } else {
    window.speechSynthesis.onvoiceschanged = refreshVoices
  }
}

function normalizeLang(lang) {
  return String(lang || '').replace(/_/g, '-').toLowerCase()
}

export function chooseVoice(language) {
  refreshVoices()
  const lang = language === 'ja' ? 'ja-jp' : 'en-us'
  const preferred = language === 'ja' ? 'kyoko' : 'samantha'
  const prefix = lang.split('-')[0]
  const matching = voices.value.filter((v) => {
    const l = normalizeLang(v.lang)
    return l === prefix || l.startsWith(prefix + '-')
  })
  return (
    matching.find((v) => v.name.toLowerCase().includes(preferred)) ||
    matching.find((v) => normalizeLang(v.lang) === lang) ||
    matching[0] ||
    null
  )
}

export function speak(word) {
  speechError.value = ''
  if (!supported) {
    speechError.value = '当前浏览器不支持语音朗读。'
    return
  }
  const synth = window.speechSynthesis
  synth.cancel()
  const utterance = new SpeechSynthesisUtterance(word.speech || word.word)
  utterance.lang = word.language === 'ja' ? 'ja-JP' : 'en-US'
  const voice = chooseVoice(word.language)
  if (voice) utterance.voice = voice
  utterance.rate = 0.85
  utterance.onerror = (event) => {
    if (event.error !== 'canceled' && event.error !== 'interrupted') {
      speechError.value = '暂时无法播放发音，请检查浏览器的语音设置。'
    }
  }
  synth.speak(utterance)
}

export function stopSpeaking() {
  if (supported) window.speechSynthesis.cancel()
  speechError.value = ''
}
