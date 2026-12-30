import assert from 'node:assert/strict'
import test from 'node:test'
import english from '../public/data/phrases-en.json' with { type: 'json' }
import japanese from '../public/data/phrases-ja.json' with { type: 'json' }
import { tileText } from '../src/utils/phraseParts.js'
import { makeQuestion, matchesAnswer, mixChoices, reviewParts, sentenceRound } from '../src/utils/recall.js'

test('英日会话能逐段还原原句，每段都有中文讲解，单段问候语改选释义', () => {
  for (const data of [english, japanese]) {
    const words = data.phrases.map(p => ({ ...p, word: p.text, kind: 'phrase' }))
    for (const word of words) {
      const parts = reviewParts(word)
      assert.equal(parts.map(p => p.text).join(data === english ? ' ' : ''), word.text)
      for (const part of parts) {
        assert.match(part.gloss, /\p{Script=Han}/u, word.id)
        assert.ok(tileText(part.text))
        assert.doesNotMatch(tileText(part.text), /[.,!?、。！？]$/)
      }
      const group = words.filter(w => w.scene === word.scene)
      const { answer, choices } = makeQuestion(word, group)
      assert.equal(choices.length, Math.max(3, parts.length))
      assert.equal(new Set(choices).size, choices.length)
      if (word.text === 'いらっしゃいませ。') {
        assert.deepEqual(answer, [word.meaning])
      } else {
        assert.ok(parts.length >= 2, word.id)
        assert.deepEqual(answer, parts.map(part => tileText(part.text)))
        assert.ok(answer.every(text => choices.includes(text)))
        assert.ok(!matchesAnswer(choices.slice(0, answer.length), answer))
        assert.ok(!matchesAnswer(answer.slice(1), answer))
        assert.ok(!matchesAnswer([...answer].reverse(), answer))
      }
    }
  }
})

test('直接拼句只抽取可重排的句子，不修改原有点读顺序', () => {
  const words = japanese.phrases.map(p => ({ ...p, word: p.text, kind: 'phrase' }))
  const original = [...words]
  const round = sentenceRound(words, words.length)
  assert.ok(round.length < words.length)
  assert.equal(new Set(round).size, round.length)
  assert.ok(round.every(w => reviewParts(w).length > 1))
  assert.equal(sentenceRound(words, 8).length, 8)
  assert.deepEqual(words, original)
})

test('英文拼句隐藏句首大写，保留第一人称和专名', () => {
  assert.equal(tileText('Could I get'), 'could I get')
  assert.equal(tileText("I'd like"), "I'd like")
  assert.equal(tileText("It's written"), "it's written")
  assert.equal(tileText('under Wang.'), 'under Wang')
})

test('词义复习从本局选出三个选项，重试时正确答案换位置', () => {
  const words = ['左', '右', '前', '后'].map((meaning, id) => ({ id, meaning }))
  const { answer, choices } = makeQuestion(words[0], words)
  assert.deepEqual(answer, ['左'])
  assert.equal(choices.length, 3)
  assert.equal(new Set(choices).size, 3)
  assert.ok(choices.includes('左'))
  const next = mixChoices(choices, answer, choices)
  assert.notEqual(next.indexOf('左'), choices.indexOf('左'))
  assert.deepEqual([...choices].sort(), next.sort())
})

test('即使随机数让顺序保持不变，拼句重试也会重新排列并避免直接给出答案', t => {
  t.mock.method(Math, 'random', () => 0.999)
  const answer = ['could I get', 'some water', 'after takeoff']
  const choices = mixChoices(answer, answer)
  const retry = mixChoices(choices, answer, choices)
  assert.notDeepEqual(choices, answer)
  assert.notDeepEqual(retry, choices)
  assert.notDeepEqual(retry, answer)
  assert.ok(matchesAnswer([...answer], answer))
})
