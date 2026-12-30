import { ref, shallowRef } from 'vue'

const canSynthesize =
  typeof window !== 'undefined' &&
  'speechSynthesis' in window &&
  'SpeechSynthesisUtterance' in window
const canPlay = typeof window !== 'undefined' && typeof window.Audio === 'function'
const audioBase = (import.meta.env?.BASE_URL ?? '/') + 'audio/'

export const speechSupported = canPlay || canSynthesize
export const speechError = ref('')
export const speakingId = ref(null)
const usingDevice = ref(false)
const recordings = shallowRef(null)
let loadingIndex
let currentAudio = null
let startTimer
let currentUtterance = null

// 来源只用于标注。索引加载失败不影响点读，也不延迟首次播放。
export function loadRecordingIndex() {
  if (recordings.value || loadingIndex) return
  loadingIndex = fetch(audioBase + 'recordings.json')
    .then(response => response.ok ? response.json() : null)
    .then(index => { recordings.value = index })
    .catch(() => {})
    .finally(() => { loadingIndex = null })
}

export function voiceLabel(word) {
  if (!speechSupported) return '暂不支持'
  if (!canPlay || (usingDevice.value && speakingId.value === word.id)) return '设备朗读'
  if (word.kind === 'phrase') return '合成语音'
  if (!recordings.value) return '播放发音'
  return recordings.value[word.id] ? '真人录音' : '合成语音'
}

function normalizeLang(lang) {
  return String(lang || '').replace(/_/g, '-').toLowerCase()
}

export function chooseVoice(language) {
  if (!canSynthesize) return null
  const lang = language === 'ja' ? 'ja-jp' : 'en-us'
  const preferred = language === 'ja' ? 'kyoko' : 'samantha'
  const prefix = lang.split('-')[0]
  const matching = window.speechSynthesis.getVoices().filter((v) => {
    const l = normalizeLang(v.lang)
    return l === prefix || l.startsWith(prefix + '-')
  })
  return (
    matching.find((v) => normalizeLang(v.lang) === lang && /natural|premium|enhanced|neural/i.test(v.name)) ||
    matching.find((v) => v.name.toLowerCase().includes(preferred)) ||
    matching.find((v) => normalizeLang(v.lang) === lang) ||
    matching[0] ||
    null
  )
}

function speakOnDevice(word, rate) {
  if (!canSynthesize) {
    speechError.value = canPlay ? '发音加载失败，请稍后重试。' : '当前浏览器不支持语音朗读。'
    return
  }
  usingDevice.value = true
  const utterance = new window.SpeechSynthesisUtterance(word.speech || word.word)
  utterance.lang = word.language === 'ja' ? 'ja-JP' : 'en-US'
  const voice = chooseVoice(word.language)
  if (voice) utterance.voice = voice
  utterance.rate = rate
  currentUtterance = utterance
  utterance.onstart = () => {
    if (currentUtterance === utterance) speakingId.value = word.id
  }
  // 切换句子时，上一句的取消事件可能晚于新句子的开始事件。
  function finish(event) {
    if (currentUtterance !== utterance) return
    currentUtterance = null
    speakingId.value = null
    if (event.error && event.error !== 'canceled' && event.error !== 'interrupted') {
      speechError.value = '暂时无法播放发音，请检查浏览器的语音设置。'
    }
  }
  utterance.onend = finish
  utterance.onerror = finish
  try {
    window.speechSynthesis.speak(utterance)
  } catch {
    finish({ error: 'synthesis-failed' })
  }
}

function stopAudio() {
  clearTimeout(startTimer)
  const audio = currentAudio
  currentAudio = null
  if (!audio) return
  audio.pause()
  audio.removeAttribute('src')
  audio.load()
}

export function speak(word, rate = 1) {
  stopSpeaking()
  if (!canPlay) return speakOnDevice(word, rate)

  const audio = new window.Audio()
  currentAudio = audio
  speakingId.value = word.id
  // 同一次失败可能先触发 error，再拒绝 play()；只允许当前音频回退一次。
  function fallback() {
    if (currentAudio !== audio) return
    stopAudio()
    speakingId.value = null
    speakOnDevice(word, rate)
  }
  audio.onplaying = () => {
    if (currentAudio === audio) clearTimeout(startTimer)
  }
  audio.onended = () => {
    if (currentAudio !== audio) return
    clearTimeout(startTimer)
    currentAudio = null
    speakingId.value = null
  }
  audio.onerror = fallback
  startTimer = setTimeout(fallback, 3500)
  try {
    audio.defaultPlaybackRate = rate
    audio.src = audioBase + 'clips/' + encodeURIComponent(word.id) + '.mp3'
    audio.playbackRate = rate
    audio.preservesPitch = true
    audio.play()?.catch(fallback)
  } catch {
    fallback()
  }
}

export function stopSpeaking() {
  stopAudio()
  const cancel = currentUtterance !== null
  currentUtterance = null
  usingDevice.value = false
  speakingId.value = null
  if (cancel) window.speechSynthesis.cancel()
  speechError.value = ''
}
