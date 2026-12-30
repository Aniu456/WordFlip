import assert from 'node:assert/strict'
import test from 'node:test'
import english from '../public/data/phrases-en.json' with { type: 'json' }
import japanese from '../public/data/phrases-ja.json' with { type: 'json' }

test('两种语言的每个场景都有中文谐音和可朗读的原文', () => {
  for (const data of [english, japanese]) {
    for (const phrase of data.phrases) {
      assert.match(phrase.soundHint, /\p{Script=Han}/u, phrase.id)
      assert.ok(phrase.text, phrase.id)
      if (data === japanese) assert.ok(phrase.kana, phrase.id)
    }
  }
})

test('语速切换保留原语言，上一句的延迟事件不会打断当前播放状态', async (t) => {
  const utterances = []
  globalThis.SpeechSynthesisUtterance = class {
    constructor(text) { this.text = text }
  }
  globalThis.window = {
    SpeechSynthesisUtterance,
    speechSynthesis: {
      cancel() {},
      getVoices: () => [],
      speak(utterance) {
        utterances.push(utterance)
        utterance.onstart()
      },
    },
  }
  t.after(() => {
    delete globalThis.window
    delete globalThis.SpeechSynthesisUtterance
  })
  const { speak, stopSpeaking, speakingId, speechError } = await import('../src/utils/speech.js')
  speak({ id: 'en', language: 'en', word: 'hello', soundHint: '哈喽' }, 1)
  speak({ id: 'ja', language: 'ja', word: '猫', speech: 'ねこ', soundHint: '内阔' }, 0.65)
  assert.deepEqual(utterances.map(u => [u.text, u.lang, u.rate]), [
    ['hello', 'en-US', 1],
    ['ねこ', 'ja-JP', 0.65],
  ])
  utterances[0].onerror({ error: 'interrupted' })
  assert.equal(speakingId.value, 'ja')
  assert.equal(speechError.value, '')
  utterances[1].onend({})
  assert.equal(speakingId.value, null)
  speak({ id: 'en', language: 'en', word: 'hello' })
  stopSpeaking()
  utterances[2].onerror({ error: 'synthesis-failed' })
  assert.equal(speakingId.value, null)
  assert.equal(speechError.value, '')
})
