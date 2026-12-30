// 词库里缺音标的词。短语按连读处理，缩写按字母名读。
const missing = {
  accompanying: '阿坎帕尼英',
  'account for': '阿考恩特佛',
  adversely: '艾德弗斯利',
  affordable: '阿福德伯尔',
  aggressiveness: '阿格雷西夫尼斯',
  approaching: '阿普罗钦',
  astonished: '阿斯托尼什特',
  asymmetrical: '诶西梅特里克尔',
  automated: '奥特梅蒂德',
  avocational: '艾沃凯申纳尔',
  awkwardly: '奥克沃德利',
  axe: '艾克斯',
  'b.c.': '比西',
  'baby-sitter': '贝比西特',
  barrenness: '拜伦尼斯',
  brawling: '布罗灵',
  cometary: '卡米泰里',
  committed: '可米蒂德',
  competing: '肯皮廷',
  competitiveness: '肯佩特蒂夫尼斯',
  conciseness: '肯赛斯尼斯',
  consciously: '康舍斯利',
  consistently: '肯西斯滕特利',
  consultancy: '肯萨尔滕西',
  coordinated: '扣奥迪内蒂德',
  courteously: '克蒂厄斯利',
  credentials: '克里登舍尔兹',
  customs: '卡斯特姆兹',
  despoiler: '迪斯波伊勒',
  diligently: '迪利真特利',
  disillusioned: '迪斯伊卢任德',
  distil: '迪斯蒂尔',
  dues: '杜兹',
  eclat: '诶克拉',
  emerging: '伊默金',
  entrenched: '恩特伦奇特',
  ethically: '埃西克利',
  exceptionally: '伊克塞普申纳利',
  'eye-catching': '艾凯钦',
  facelift: '费斯利夫特',
  'far-reaching': '法里钦',
  firework: '法伊尔沃克',
  'first-rate': '弗斯特雷特',
  fleeting: '弗利廷',
  fruitfulness: '弗鲁特富尔尼斯',
  fruitlessly: '弗鲁特勒斯利',
  genetically: '杰内蒂克利',
  grants: '格兰茨',
  'hands-on': '汉兹昂',
  hypotheses: '海帕瑟西兹',
  'in spite of': '因斯派特阿夫',
  indefinitely: '因德菲尼特利',
  inextricably: '因埃克斯特里克伯利',
  instinctively: '因斯廷克蒂夫利',
  intellectually: '因特莱克丘利',
  intentionally: '因滕申纳利',
  interconnecting: '因特肯内克廷',
  inversely: '因弗斯利',
  ironically: '艾罗尼克利',
  irregularly: '伊雷格尤勒利',
  jewels: '朱尔兹',
  laboriously: '勒博里厄斯利',
  larvae: '拉尔维',
  laurels: '洛勒尔兹',
  'living-room': '利文鲁姆',
  'long-range': '朗雷恩吉',
  lyrically: '利里克利',
  measures: '梅热兹',
  mechanized: '梅克奈兹德',
  meticulously: '默蒂丘勒斯利',
  multistory: '马尔蒂斯托里',
  narrator: '奈雷特',
  notoriously: '诺托里厄斯利',
  obsessed: '阿布塞斯特',
  'p.m.': '皮艾姆',
  packed: '帕克特',
  paradoxically: '派勒多克西克利',
  patroller: '帕特罗勒',
  perennially: '珀雷尼利',
  pioneering: '派厄尼尔英',
  positively: '帕泽蒂夫利',
  predominantly: '普里多米嫩特利',
  prescribed: '普里斯克赖布德',
  prohibitively: '普罗希比蒂夫利',
  prototypical: '普罗托蒂皮克尔',
  purified: '皮尤里法伊德',
  recurring: '里克林',
  remaining: '里梅宁',
  rentable: '伦特伯尔',
  reservior: '雷泽夫瓦尔', // 原词库拼写，按 reservoir 读。
  reverently: '雷弗伦特利',
  routinely: '鲁廷利',
  ruins: '鲁因兹',
  saltiness: '索尔蒂尼斯',
  scrupulously: '斯克鲁皮尤勒斯利',
  seamen: '西门',
  sheltered: '谢尔特德',
  'sitting-room': '西廷鲁姆',
  'so-called': '搜考尔德',
  'space shuttle': '斯佩斯沙特尔',
  sparingly: '斯佩林利',
  specialized: '斯佩舍莱兹德',
  specified: '斯佩西法伊德',
  spectacularly: '斯佩克塔丘勒利',
  spectra: '斯佩克特拉',
  spontaneously: '斯庞泰尼厄斯利',
  sporadically: '斯珀拉迪克利',
  stimuli: '斯蒂谬赖',
  strenuously: '斯特雷纽厄斯利',
  strikingly: '斯特赖金利',
  strings: '斯特林兹',
  stubbornness: '斯塔本尼斯',
  stylized: '斯泰莱兹德',
  subduct: '萨布达克特',
  subjected: '瑟布杰克蒂德',
  sunglasses: '桑格拉西兹',
  superficially: '苏珀菲舍利',
  supremely: '苏普里姆利',
  surprisingly: '瑟普赖津利',
  textured: '泰克斯彻德',
  theatre: '西厄特',
  'thousand-fold': '扫曾德佛尔德',
  traditionally: '特拉迪申纳利',
  tropics: '特罗皮克斯',
  troubling: '特拉布灵',
  turnpike: '特恩派克',
  ultrasonics: '阿尔特拉索尼克斯',
  unevenly: '安伊文利',
  unquestionably: '安奎斯成纳伯利',
  uptodate: '阿普特戴特',
  videotape: '维迪欧泰普',
  vividly: '维维德利',
  waggon: '瓦根',
  'well-known': '韦尔诺恩',
  'world-wide': '沃尔德外德',
}

// 订正源音标中的漏音、错音以及少数没有分隔符的多读音条目。
const corrected = {
  abandonment: 'əbændənmənt',
  abashed: 'əbæʃt',
  abuse: 'əbju:s',
  barb: 'bɑ:b',
  bath: 'bæθ',
  bipedal: 'baipedəl',
  bow: 'bou',
  brandish: 'brændiʃ',
  brass: 'bræs',
  brilliantly: 'briljəntli',
  cigaret: 'sigəret',
  consider: 'kənsidə',
  contention: 'kəntenʃən',
  convenience: 'kənvi:njəns',
  crustacean: 'krʌsteiʃən',
  earnings: 'ɜ:niŋz',
  engagement: 'ingeidʒmənt',
  enlightenment: 'inlaitənmənt',
  extraordinarily: 'ikstrɔ:dənɛrili',
  forthcoming: 'fɔ:θkʌmiŋ',
  fortunately: 'fɔ:tʃənətli',
  furniture: 'fɜ:nitʃə',
  habitual: 'həbitʃuəl',
  hamper: 'hæmpə',
  inconvenient: 'inkənvi:njənt',
  influential: 'influenʃəl',
  liberty: 'libəti',
  'long-standing': 'lɔŋstændiŋ',
  maximum: 'mæksiməm',
  measurement: 'meʒəmənt',
  notably: 'noutəbli',
  obstruction: 'əbstrʌkʃən',
  overtaxed: 'ouvətækst',
  particularly: 'pətikjuləli',
  penchant: 'pentʃənt',
  permanently: 'pɜ:mənəntli',
  philanthropic: 'filænθrɒpik',
  proliferate: 'prəlifəreit',
  rhythmical: 'riðmikəl',
  salvation: 'sælveiʃən',
  shut: 'ʃʌt',
  simultaneously: 'saiməlteiniəsli',
  soaring: 'sɔ:riŋ',
  splendid: 'splendid',
  survivability: 'səvaivəbiliti',
  timely: 'taimli',
  unfortunately: 'ʌnfɔ:tʃənətli',
  unscrupulously: 'ʌnskru:pjuləsli',
}

// 普通话没有对应音或逐音拼接比较拗口的常用读法。
const familiar = {
  apple: '艾普尔',
  baggage: '拜格吉',
  banana: '芭娜娜',
  beautiful: '比尤蒂弗尔',
  brown: '布朗',
  colonel: '科尔讷尔',
  comfortable: '卡姆弗特伯尔',
  communication: '可谬尼凯申',
  company: '康帕尼',
  competitive: '肯佩特蒂夫',
  computer: '肯皮尤特',
  dictionary: '迪克申纳里',
  disease: '迪兹伊兹',
  education: '艾朱凯申',
  employee: '恩普洛伊',
  english: '英格利什',
  hello: '哈喽',
  hour: '奥尔',
  information: '因弗梅申',
  island: '艾兰德',
  king: '金',
  language: '兰圭吉',
  luggage: '拉格伊吉',
  manage: '曼尼吉',
  management: '曼尼吉门特',
  mortgage: '莫格吉',
  ohm: '噢姆',
  orange: '奥兰吉',
  psychology: '赛考勒吉',
  question: '奎斯成',
  reservoir: '雷泽夫瓦尔',
  rhythm: '里泽姆',
  school: '斯库尔',
  science: '赛恩斯',
  student: '斯图登特',
  theater: '西厄特',
  think: '辛克',
  thousandfold: '扫曾德佛尔德',
  through: '斯鲁',
  vegetable: '维吉特伯尔',
  vocabulary: '沃凯比尤勒里',
  voyage: '沃伊吉',
  water: '沃特',
  wednesday: '温兹戴',
  word: '沃德',
  world: '沃尔德',
  yacht: '雅特',
}

// 按“声母 + 韵母”查近似普通话音节。末五列把鼻音并入韵母，
// 如 /bæn/ → 班、/ʃən/ → 申、/tiŋ/ → 廷，避免每个辅音都占一个字。
const finals = 'æ a ə e i u ɒ ei ai au ou ɜ ju an ən in ɒn iŋ'.split(' ')
const rows = {
  '': '艾 阿 呃 埃 伊 乌 奥 诶 艾 奥 欧 厄 尤 安 恩 因 昂 英',
  b: '巴 巴 伯 贝 比 布 博 贝 拜 鲍 波 伯 比尤 班 本 宾 邦 冰',
  p: '帕 帕 普 佩 皮 普 珀 佩 派 鲍 珀 珀 皮尤 潘 彭 品 庞 平',
  m: '马 马 默 梅 米 穆 莫 梅 麦 茂 莫 默 谬 曼 门 民 芒 明',
  f: '法 法 弗 费 菲 富 佛 费 法伊 法奥 佛 弗 菲尤 范 芬 芬 方 芬',
  v: '瓦 瓦 弗 维 维 沃 沃 维 瓦伊 沃奥 沃 弗 维尤 万 文 文 望 文',
  t: '塔 塔 特 泰 蒂 图 托 泰 泰 涛 托 特 图 坦 滕 廷 汤 廷',
  d: '达 达 德 戴 迪 杜 多 戴 戴 道 多 德 杜 丹 登 丁 当 丁',
  n: '纳 纳 纳 内 尼 努 诺 内 奈 瑙 诺 纳 纽 南 嫩 宁 囊 宁',
  l: '拉 拉 勒 莱 利 卢 洛 雷 赖 劳 罗 勒 柳 兰 伦 林 朗 灵',
  k: '凯 卡 克 凯 基 库 科 凯 凯 考 扣 科 丘 坎 肯 金 康 京',
  g: '盖 嘎 格 盖 吉 古 戈 盖 盖 高 够 格 久 甘 根 金 冈 京',
  h: '哈 哈 赫 海 希 胡 霍 黑 海 豪 厚 赫 休 汉 亨 欣 杭 兴',
  r: '拉 拉 勒 雷 里 鲁 罗 雷 赖 劳 罗 勒 瑞 兰 伦 林 荣 灵',
  s: '萨 萨 瑟 塞 西 苏 索 塞 赛 索 搜 瑟 苏 桑 森 辛 桑 星',
  z: '扎 扎 泽 泽 兹 祖 佐 泽 载 造 走 泽 祖 赞 曾 津 藏 津',
  θ: '萨 萨 瑟 塞 西 苏 索 塞 赛 扫 搜 瑟 苏 桑 森 辛 桑 星',
  ð: '达 达 德 戴 迪 杜 多 戴 戴 道 豆 德 杜 丹 登 丁 当 丁',
  ʃ: '沙 沙 舍 谢 希 舒 绍 谢 晒 烧 秀 舍 休 山 申 欣 尚 星',
  ʒ: '扎 扎 热 热 日 如 若 热 宅 绕 柔 热 朱 然 任 金 让 金',
  ʧ: '查 查 彻 切 奇 楚 乔 切 柴 超 绸 彻 丘 阐 成 亲 昌 钦',
  ʤ: '加 扎 哲 杰 吉 朱 乔 杰 扎伊 招 周 哲 朱 詹 真 金 张 金',
  w: '瓦 瓦 沃 韦 维 乌 沃 维 外 哇 沃 沃 乌 万 温 温 旺 翁',
  j: '亚 亚 耶 耶 伊 尤 哟 耶 亚伊 姚 尤 耶 尤 扬 延 因 央 英',
  kw: '夸 夸 阔 奎 奎 库 阔 奎 快 考 阔 奎 丘 宽 昆 奎因 匡 奎英',
  gw: '瓜 瓜 果 圭 圭 古 果 圭 乖 高 郭 格 久 关 滚 圭因 光 圭英',
}
const syllables = Object.fromEntries(
  Object.entries(rows).map(([onset, row]) => {
    const sounds = row.split(' ')
    return [onset, Object.fromEntries(finals.map((final, i) => [final, sounds[i]]))]
  }),
)

// 音节之外的辅音：如 /pl/ 保留短促的“普”，/kt/ 收尾为“克特”。
const consonants = {
  b: '布', p: '普', m: '姆', f: '夫', v: '夫', t: '特', d: '德', n: '恩',
  l: '尔', k: '克', g: '格', h: '赫', r: '尔', s: '斯', z: '兹', θ: '斯',
  ð: '兹', ʃ: '什', ʒ: '日', ʧ: '奇', ʤ: '吉', w: '乌', j: '伊', ŋ: '昂',
}

function normalize(word, phonetic) {
  // ECDICT 混用了旧式音标和 IPA，例如 ә/ə、i/ɪ、^/ɡ、反斜线/ɜ。
  let ipa = phonetic
    .replace(/^[., ]+/, '')
    .split(/;|[.,](?=\s|-)/, 1)[0] // 多读音取首项；词内的点和逗号也可能表示次重音。
    .replace(/\([rh]\)/g, '')
    .replace(/['ˈˌ.,()\s/[\]-]/g, '')
    .replace(/[ɡ^]/g, 'g')
    .replace(/\\+/g, 'ɜ')
    .replace(/ә/g, 'ə')
    .replace(/ɚ/g, 'ər')
    .replace(/ɪ/g, 'i')
    .replace(/ʊ/g, 'u')
    .replace(/ɔ/g, 'ɒ')
    .replace(/[єɛ]/g, 'e')
    .replace(/ə[:ː]/g, 'ɜ')
    .replace(/[:ː]/g, '')
    .replace(/j(?=[bdfhklmnpstvwzθ])/g, 'u') // 旧音标中部分 /u/ 误录成 j，如 woods、okay。
    .replace(/əu/g, 'ou')
    .replace(/[ɑʌ]/g, 'a')
    .replace(/hw/g, 'w')
    .replace(/tʃ/g, 'ʧ')
    .replace(/dʒ/g, 'ʤ')
    .replace(/([mn])l$/g, '$1əl')
    .replace(/([szʃʒtdkgvfp])n(?=[stl]|$)/g, '$1ən') // cotton、reason、-ʃn 等音节辅音
    .replace(/([ʃʒ])ən(?=[əi])/g, '$1ənn') // -tional 中 n 兼作“申”的韵尾和“纳”的声母
    .replace(/([lndtmvpz])jə/g, '$1iə')
    .replace(/([aeiu])ər/g, '$1r')
    .replace(/eə/g, 'er')
    .replace(/([aeiu])əl/g, '$1l')
    .replace(/m(?=[pbfv])/g, 'n')

  // 词尾弱读的 -a、-ia 和 -er 在英式音标中都可写作 /ə/。
  if (word.endsWith('a')) ipa = ipa.replace(/iə$/, 'ija').replace(/ə$/, 'a')
  return ipa
}

const nasal = { æ: 'an', a: 'an', e: 'ən', ə: 'ən', i: 'in', ɒ: 'ɒn' }
const isVowel = (sound) => Object.hasOwn(syllables[''], sound)

function transcribe(word, phonetic) {
  // 双元音、/ju/ 和圆唇辅音优先配对；backward、clockwise 等在词根间断开。
  const ipa = normalize(word, phonetic)
  const phones = ipa.match(/ai|ei|au|ou|ju|kw(?!əd|aiz)|gw|./gu) || []
  let result = ''
  for (let i = 0; i < phones.length; i++) {
    const phone = phones[i]
    let onset = ''
    if (!isVowel(phone)) {
      if (!syllables[phone] || !isVowel(phones[i + 1])) {
        const coda = consonants[phone]
        if (phone === 'f' && /^[lr]$/.test(phones[i + 1])) result += '弗'
        else if (coda && !result.endsWith(coda)) result += coda
        continue
      }
      onset = phone
      i++
    }

    let vowel = phones[i]
    const next = phones[i + 1]
    // 通常把元音前的 n 留给下一音节，但 un- 在 unexpected 等词中自成音节。
    const prefix = i === 0 && word.startsWith('un')
    const closesWithN = next === 'n' && (prefix || !isVowel(phones[i + 2]))
    if (nasal[vowel] && (next === 'ŋ' || closesWithN)) {
      if (next === 'ŋ' && vowel === 'i') vowel = 'iŋ'
      else if (next === 'ŋ' && (vowel === 'a' || (vowel === 'æ' && !phones[i + 2]))) vowel = 'ɒn'
      else vowel = nasal[vowel]
      i++
    }
    if (vowel === 'ə' && !onset) {
      result += i === 0 ? '阿' : next ? '厄' : '尔'
    } else {
      result += syllables[onset][vowel]
    }
  }
  // 词库通常不标尾音 r。塞音后补轻读的儿化，区分 act/actor、bat/batter。
  if (/[eo]r$/.test(word) && /[ptkbdg]ə$/.test(ipa)) result += '儿'
  return result
}

/** 从词库原音标生成中文近音提示；没有已知读音时不猜测拼写。 */
export function englishHint(word, phonetic) {
  const key = String(word || '').trim().toLowerCase()
  if (Object.hasOwn(familiar, key)) return familiar[key]
  const source = Object.hasOwn(corrected, key) ? corrected[key] : String(phonetic || '').trim()
  if (source) return transcribe(key, source)
  return Object.hasOwn(missing, key) ? missing[key] : ''
}
