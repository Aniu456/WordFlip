import assert from 'node:assert/strict'
import test from 'node:test'
import { audioPacks } from '../scripts/audio.js'
import recordings from '../public/audio/recordings.json' with { type: 'json' }
import english from '../public/data/wordbooks.json' with { type: 'json' }
import japanese from '../public/data/japanese.json' with { type: 'json' }
import enPhrases from '../public/data/phrases-en.json' with { type: 'json' }
import jaPhrases from '../public/data/phrases-ja.json' with { type: 'json' }
import { talks } from '../src/data/talks.js'

test('每个词条和会话都有唯一 MP3，所有真人录音均可追溯来源', () => {
  const expected = new Set([
    ...english.words.map(w => 'en-' + w.id),
    ...japanese.words.map(w => w.id),
    ...enPhrases.phrases.map(w => w.id),
    ...jaPhrases.phrases.map(w => w.id),
    ...talks.flatMap(talk => talk.words.map(w => w.id)),
  ])
  const credited = new Set(Object.keys(recordings))
  for (const { name, files } of audioPacks()) {
    for (const [file, bytes] of Object.entries(files)) {
      assert.match(file, /^(en|ja)-[a-z0-9 .-]+\.mp3$/)
      const id = file.slice(0, -4)
      assert.ok(expected.delete(id), `多余或重复音频：${id}`)
      assert.ok(bytes.length > 1000 && (
        (bytes[0] === 0xff && (bytes[1] & 0xe0) === 0xe0) ||
        String.fromCharCode(...bytes.slice(0, 3)) === 'ID3'
      ), `无效 MP3：${id}`)
      if (!name.startsWith('kokoro-')) {
        assert.equal(recordings[id]?.[0], name, id)
        assert.ok(recordings[id][1], id)
        credited.delete(id)
      }
    }
  }
  assert.deepEqual([...expected], [])
  assert.deepEqual([...credited], [])
})

function mockAudio(t, device = false) {
  const clips = []
  const utterances = []
  globalThis.window = {
    Audio: class {
      constructor() { clips.push(this) }
      play() { return Promise.resolve() }
      pause() { this.paused = true }
      removeAttribute(key) { delete this[key] }
      load() {}
    },
  }
  if (device) {
    window.SpeechSynthesisUtterance = class {
      constructor(text) { this.text = text }
    }
    window.speechSynthesis = {
      getVoices: () => [
        { lang: 'ja-JP', name: 'Kyoko' },
        { lang: 'ja_JP', name: 'Natural' },
      ],
      speak(utterance) {
        utterances.push(utterance)
        utterance.onstart()
      },
      cancel() {},
    }
  }
  t.after(() => { delete globalThis.window })
  return { clips, utterances }
}

test('没有设备语音也可播 MP3，常速和慢速保持音高，加载失败给出提示', async t => {
  const { clips } = mockAudio(t)
  const speech = await import('../src/utils/speech.js?audio-only')
  assert.equal(speech.speechSupported, true)
  speech.speak({ id: 'en-account for' })
  assert.equal(clips[0].src, '/audio/clips/en-account%20for.mp3')
  assert.equal(clips[0].playbackRate, 1)
  clips[0].onplaying()
  clips[0].onended()
  assert.equal(speech.speakingId.value, null)
  speech.speak({ id: 'ja-1' }, 0.65)
  assert.equal(clips[1].playbackRate, 0.65)
  assert.equal(clips[1].preservesPitch, true)
  clips[1].onerror()
  assert.match(speech.speechError.value, /加载失败/)
  assert.equal(speech.speakingId.value, null)
})

test('连续点读取消旧音频，只有当前条目失败才按原语种与语速回退一次', async t => {
  const { clips, utterances } = mockAudio(t, true)
  const speech = await import('../src/utils/speech.js?fallback')
  const word = { id: 'ja-1', language: 'ja', speech: 'おはようございます' }
  speech.speak({ id: 'en-abandon' })
  speech.speak(word, 0.65)
  assert.equal(clips[0].paused, true)
  clips[0].onerror()
  clips[0].onended()
  assert.equal(speech.speakingId.value, word.id)
  assert.equal(utterances.length, 0)
  clips[1].onerror()
  clips[1].onerror()
  assert.equal(utterances.length, 1)
  assert.equal(utterances[0].lang, 'ja-JP')
  assert.equal(utterances[0].text, word.speech)
  assert.equal(utterances[0].rate, 0.65)
  assert.equal(utterances[0].voice.name, 'Natural')
  assert.equal(speech.voiceLabel(word), '设备朗读')
  speech.speak(word)
  speech.stopSpeaking()
  clips[2].onerror()
  assert.equal(utterances.length, 1)
  assert.equal(speech.speakingId.value, null)
  assert.equal(speech.speechError.value, '')
})

test('播放请求被拒绝时回退，已取消的请求即使稍后被拒绝也不再朗读', async t => {
  const { clips, utterances } = mockAudio(t, true)
  const speech = await import('../src/utils/speech.js?rejected')
  window.Audio.prototype.play = () => Promise.reject(new Error('decode failed'))
  speech.speak({ id: 'en-abandon', language: 'en', word: 'abandon' })
  speech.speak({ id: 'en-queue', language: 'en', word: 'queue' })
  await Promise.resolve()
  clips[1].onerror()
  assert.deepEqual(utterances.map(u => u.text), ['queue'])
  speech.stopSpeaking()
})

test('点读和拼句始终播放同一条角色语音，慢速、超时、加载失败和自动播放受限均不切到设备朗读', async t => {
  t.mock.timers.enable({ apis: ['setTimeout'] })
  const { clips, utterances } = mockAudio(t, true)
  const speech = await import('../src/utils/speech.js?phrases')
  for (const word of [
    { ...enPhrases.phrases[0], kind: 'phrase' },
    { ...jaPhrases.phrases[90], kind: 'phrase' },
    talks[0].words[15],
  ]) {
    const src = `/audio/clips/${word.id}.mp3`
    speech.speak(word)
    assert.equal(clips.at(-1).src, src)
    t.mock.timers.tick(10000)
    assert.match(speech.speechError.value, /加载失败/)
    speech.speak(word, 0.65)
    assert.equal(clips.at(-1).src, src)
    assert.equal(clips.at(-1).playbackRate, 0.65)
    assert.equal(clips.at(-1).preservesPitch, true)
    clips.at(-1).onerror()
    assert.match(speech.speechError.value, /加载失败/)
    speech.retryPlayback.value()
    assert.equal(clips.at(-1).src, src)
    assert.equal(clips.at(-1).playbackRate, 0.65)
    assert.equal(speech.retryPlayback.value, null)
    assert.equal(speech.speechError.value, '')
    clips.at(-1).onplaying()
    clips.at(-1).onended()
    assert.equal(speech.speakingId.value, null)
  }
  window.Audio.prototype.play = () => Promise.reject(new DOMException('blocked', 'NotAllowedError'))
  speech.speak(talks[0].words[0])
  await Promise.resolve()
  assert.match(speech.speechError.value, /自动播放/)
  assert.equal(typeof speech.retryPlayback.value, 'function')
  speech.stopSpeaking()
  assert.equal(speech.retryPlayback.value, null)
  assert.deepEqual(utterances, [])
})

test('换题复用手机已经允许的播放器，上一句的延迟拒绝不能中断新句子', async t => {
  const { clips, utterances } = mockAudio(t, true)
  const speech = await import('../src/utils/speech.js?reuse')
  const [first, second] = talks[0].words
  speech.speak(first)
  const audio = clips[0]
  audio.onplaying()
  audio.onended()
  let rejectPrevious
  audio.play = () => new Promise((_, reject) => { rejectPrevious = reject })
  speech.speak(first, 0.65)
  audio.play = () => Promise.resolve()
  speech.speak(second)
  rejectPrevious(new DOMException('blocked', 'NotAllowedError'))
  await Promise.resolve()
  assert.equal(clips.length, 1)
  assert.equal(audio.src, `/audio/clips/${second.id}.mp3`)
  assert.equal(audio.playbackRate, 1)
  assert.equal(speech.speakingId.value, second.id)
  assert.equal(speech.retryPlayback.value, null)
  assert.deepEqual(utterances, [])
  speech.stopSpeaking()
})
