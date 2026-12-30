import assert from 'node:assert/strict'
import test from 'node:test'
import japanese from '../public/data/japanese.json' with { type: 'json' }
import { japaneseHint } from '../src/utils/japaneseHint.js'

test('词库每条读音都有汉字谐音，且保留每处促音和片假名长音', () => {
  assert.ok(japanese.words.length >= 400)
  for (const { id, kana } of japanese.words) {
    const hint = japaneseHint(kana)
    const label = `${id} ${kana}: ${hint}`
    assert.match(hint, /^\p{Script=Han}[\p{Script=Han}—· ]*$/u, label)
    assert.equal(hint.split('·').length, kana.split(/[っッ]/).length, label)
    assert.ok(hint.split('—').length >= kana.split('ー').length, label)
  }
})

test('问候语里的助词、普通的は和礼貌用语', () => {
  assert.equal(japaneseHint('こんにちは'), '空尼奇哇')
  assert.equal(japaneseHint('こんばんは'), '空班哇')
  assert.equal(japaneseHint('は'), '哈')
  assert.equal(japaneseHint('はは'), '哈哈')
  assert.equal(japaneseHint('ありがとうございます'), '阿里嘎托— 锅杂伊马斯')
  assert.equal(japaneseHint('すみません'), '斯密马森')
})

test('长音、拗音、拨音和促音可以组合', () => {
  assert.equal(japaneseHint('せんせい'), '森赛—')
  assert.equal(japaneseHint('おおきい'), '哦—基—')
  assert.equal(japaneseHint('ぎゅうにゅう'), '久—纽—')
  assert.equal(japaneseHint('びょういん'), '标—因')
  assert.equal(japaneseHint('きんようび'), '金哟—比')
  assert.equal(japaneseHint('がっこう'), '嘎·阔—')
  assert.equal(japaneseHint('いってらっしゃい'), '伊·泰拉·夏伊')
})

test('片假名和半角片假名', () => {
  assert.equal(japaneseHint('コーヒー'), '阔—希—')
  assert.equal(japaneseHint('ジュース'), '啾—斯')
  assert.equal(japaneseHint('ベッド'), '贝·多')
  assert.equal(japaneseHint(' ﾍﾞｯﾄﾞ '), '贝·多')
  assert.equal(japaneseHint('レストラン'), '雷斯托兰')
})

test('缺少假名或遇到无法转换的字时不返回残缺谐音', () => {
  for (const value of [undefined, null, '', '  ', 'ー', '日本語', 'お茶']) {
    assert.equal(japaneseHint(value), '')
  }
})
