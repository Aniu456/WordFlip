import { ref, shallowRef } from 'vue'

const canSynthesize =
  typeof window !== 'undefined' &&
  'speechSynthesis' in window &&
  'SpeechSynthesisUtterance' in window
const canPlay = typeof window !== 'undefined' && typeof window.Audio === 'function'
const audioBase = (import.meta.env?.BASE_URL ?? '/') + 'audio/'

export const speechSupported = canPlay || canSynthesize
export const speechError = ref('')
export const retryPlayback = shallowRef(null)
export const speakingId = ref(null)
const usingDevice = ref(false)
const recordings = shallowRef(null)
let loadingIndex
let currentPlayback = null
let sentenceAudio = null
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
  if (word.kind === 'phrase') return canPlay ? '合成语音' : '暂不支持'
  if (!canPlay || (usingDevice.value && speakingId.value === word.id)) return '设备朗读'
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
  if (!currentPlayback) return
  const { audio } = currentPlayback
  currentPlayback = null
  audio.pause()
  audio.removeAttribute('src')
  audio.load()
}

export function speak(word, rate = 1) {
  stopSpeaking()
  // 点读、拼句和答题反馈使用同一条角色音频，避免加载失败时突然换成设备音色。
  const phrase = word.kind === 'phrase'
  if (phrase && !canPlay) {
    speechError.value = '当前浏览器不支持播放句子录音。'
    return
  }
  if (!canPlay) return speakOnDevice(word, rate)

  // 部分手机浏览器按媒体元素记录播放许可。连续拼句复用已播放过的播放器。
  const audio = (phrase && sentenceAudio) || new window.Audio()
  const request = { audio }
  currentPlayback = request
  speakingId.value = word.id
  // 复用时也要忽略上一句迟到的 play() 拒绝。
  function fallback(error) {
    if (currentPlayback !== request) return
    stopAudio()
    speakingId.value = null
    if (phrase || error?.name === 'NotAllowedError') {
      speechError.value = error?.name === 'NotAllowedError'
        ? '自动播放受限。'
        : '原句音频加载失败。'
      retryPlayback.value = () => speak(word, rate)
      return
    }
    speakOnDevice(word, rate)
  }
  audio.onplaying = () => {
    if (currentPlayback !== request) return
    clearTimeout(startTimer)
    if (phrase) sentenceAudio = audio
  }
  audio.onended = () => {
    if (currentPlayback !== request) return
    clearTimeout(startTimer)
    currentPlayback = null
    speakingId.value = null
  }
  audio.onerror = fallback
  startTimer = setTimeout(fallback, phrase ? 10000 : 3500)
  try {
    audio.defaultPlaybackRate = rate
    audio.src = audioBase + 'clips/' + encodeURIComponent(word.id) + '.mp3'
    audio.playbackRate = rate
    audio.preservesPitch = true
    audio.play()?.catch(fallback)
  } catch (error) {
    fallback(error)
  }
}

export function stopSpeaking() {
  stopAudio()
  retryPlayback.value = null
  const cancel = currentUtterance !== null
  currentUtterance = null
  usingDevice.value = false
  speakingId.value = null
  if (cancel) window.speechSynthesis.cancel()
  speechError.value = ''
}
