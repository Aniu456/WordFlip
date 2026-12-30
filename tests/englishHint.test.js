import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import test from 'node:test'
import { englishHint } from '../src/utils/englishHint.js'

const data = new URL('../public/data/wordbooks.json', import.meta.url)
const { words } = JSON.parse(readFileSync(data, 'utf8'))
const phonetics = new Map(words.map(({ word, phonetic }) => [word, phonetic]))

function hint(word) {
  assert.ok(phonetics.has(word), `词库中找不到 ${word}`)
  return englishHint(word, phonetics.get(word))
}

test('逐条检查原始词库，包含空音标、缩写、短语和复合词', () => {
  assert.ok(words.length > 0)
  for (const { word, phonetic } of words) {
    assert.match(englishHint(word, phonetic), /^\p{Script=Han}+$/u, `${word} /${phonetic}/`)
  }
})

test('空音标按具体读音补齐，拼写变体读音一致', () => {
  assert.equal(hint('B.C.'), '比西')
  assert.equal(hint('P.M.'), '皮艾姆')
  assert.equal(hint('in spite of'), '因斯派特阿夫')
  assert.equal(hint('space shuttle'), '斯佩斯沙特尔')
  assert.equal(hint('world-wide'), '沃尔德外德')
  for (const [a, b] of [
    ['axe', 'ax'],
    ['theatre', 'theater'],
    ['uptodate', 'up-to-date'],
    ['waggon', 'wagon'],
    ['reservior', 'reservoir'],
    ['thousand-fold', 'thousandfold'],
  ]) {
    assert.equal(hint(a), hint(b), a)
  }
})

test('按音标区分读音，兼容 ECDICT 和 IPA，多个读音取首项', () => {
  assert.equal(hint('abandon'), '阿班登')
  assert.equal(englishHint('abandon', '/əˈbændən/'), hint('abandon'))
  assert.equal(englishHint('choice', '[tʃɔɪs]'), '乔伊斯')
  assert.equal(englishHint('attention', 'əˈtɛnʃn'), '阿滕申')
  assert.equal(hint('lead'), '利德')
  assert.equal(englishHint('lead', 'led'), '莱德')
  assert.equal(hint('minute'), '米尼特')
  assert.equal(hint('air'), '埃尔')
  assert.equal(hint('area'), '埃里亚')
  assert.equal(hint('act'), '艾克特')
  assert.equal(hint('actor'), '艾克特儿')
})

test('常见词、不发音字母和相同拼写片段的特殊发音', () => {
  for (const [word, expected] of Object.entries({
    business: '比兹尼斯',
    university: '尤尼弗西蒂',
    international: '因特纳申纳尔',
    vocabulary: '沃凯比尤勒里',
    psychology: '赛考勒吉',
    honest: '奥尼斯特',
    knight: '奈特',
    debt: '戴特',
    doubt: '道特',
    colonel: '科尔讷尔',
    queue: '丘',
    thought: '索特',
    tough: '塔夫',
    cough: '科夫',
    bough: '鲍',
  })) {
    assert.equal(hint(word), expected, word)
  }
})

test('转码异常、错误音标和长词保留关键音节', () => {
  assert.equal(hint('God'), '戈德')
  assert.equal(hint('woods'), '乌德兹')
  assert.equal(hint('converter'), '肯弗特儿')
  assert.equal(hint('brandish'), '布兰迪什')
  assert.equal(hint('consider'), '肯西德儿')
  assert.equal(hint('industrialization'), '因达斯特里赖泽申')
  assert.equal(hint('electromagnetic'), '伊莱克特罗马格尼蒂克')
  assert.equal(hint('indiscriminately'), '因迪斯克里米纳特利')
  assert.equal(hint('three-dimensional'), '斯里迪门申纳尔')
})
