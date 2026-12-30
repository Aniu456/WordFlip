import extraExamples from './talkExamples.json' with { type: 'json' }

// 演讲仅链接到 TED 官方页面。下方练习均为独立编写的例句，不使用演讲字幕。
export const talks = [
  {
    id: 'habits', topic: '培养习惯', speaker: 'Matt Cutts',
    title: 'Try something new for 30 days',
    slug: 'matt_cutts_try_something_new_for_30_days',
    examples: [
      ['I want to|try|something new.', '我想试试新事物。', ['我想', '试试', '新事物'],
        'something new', '形容词修饰 something 时放在它后面。想说“一件有趣的事”，可以说 something interesting。', '艾 旺特 图 特赖 桑辛 纽。'],
      ["I'll|take a walk|after dinner.", '我会在晚饭后散步。', ['我会', '散步', '在晚饭后'],
        "I'll + 动词原形", "I'll 是 I will 的缩写。说接下来的打算时，will 后直接接 take，不加 to。", '艾尔 泰克 额 沃克 阿夫特 迪纳。'],
      ['Can I|keep this up|for a month?', '我能坚持一个月吗？', [['我能', '吗'], '坚持', '一个月'],
        'for + 一段时间', 'for a month 说明坚持多久。把 a month 换成 two weeks，就变成“坚持两周”。', '坎 艾 基普 迪斯 阿普 佛 额 芒斯？'],
      ['It gets|easier|every day.', '这件事每天都变得更容易。', [['这件事', '都变得'], '更容易', '每天'],
        'get + 比较级', 'get 表示“变得”。easy 变比较级时，把 y 换成 i 再加 er，写成 easier。', '伊特 盖茨 伊齐尔 埃夫瑞 戴。'],
    ],
  },
  {
    id: 'focus', topic: '告别拖延', speaker: 'Tim Urban',
    title: 'Inside the mind of a master procrastinator',
    slug: 'tim_urban_inside_the_mind_of_a_master_procrastinator',
    examples: [
      ['I keep|putting off|my homework.', '我总是拖着不做作业。', ['我总是', '拖着不做', '作业'],
        'keep doing', 'keep 后接动词的 -ing 形式，表示反复做某事。put off 是“推迟”，put 要双写 t 再加 ing。', '艾 基普 普听 奥夫 麦 厚姆沃克。'],
      ['The deadline|is|tomorrow.', '截止日期是明天。', ['截止日期', '是', '明天'],
        'the · 定冠词', '双方知道在说哪项任务的截止日期，所以用 the。第一次随口提到一个期限时，可以说 a deadline。', '泽 戴德莱恩 伊兹 特莫柔。'],
      ["Let's|start with|one small task.", '我们先从一个小任务开始吧。', [['我们', '吧'], ['先从', '开始'], '一个小任务'],
        "Let's + 动词原形", "Let's 是 let us 的缩写，用来提议一起做某事。start with 后面说先做什么。", '莱茨 斯塔特 威兹 万 斯莫尔 塔斯克。'],
      ['I feel|better|once I start.', '我一开始做就感觉好多了。', ['就感觉', '好多了', '我一开始做'],
        'once 引出时间', '这里的 once 表示“一旦”。也可以把条件放前面：Once I start, I feel better.', '艾 菲尔 贝特 万斯 艾 斯塔特。'],
    ],
  },
  {
    id: 'voice', topic: '表达与倾听', speaker: 'Julian Treasure',
    title: 'How to speak so that people want to listen',
    slug: 'julian_treasure_how_to_speak_so_that_people_want_to_listen',
    examples: [
      ['Could you|speak|a little slower?', '您能说慢一点吗？', [['您能', '吗'], '说', '慢一点'],
        'a little + 比较级', 'a little 放在比较级前表示“一点”。a little louder 就是“大声一点”。', '库德 优 斯皮克 额 利特尔 斯楼尔？'],
      ['I missed|the last part.', '我没听清最后一部分。', ['我没听清', '最后一部分'],
        'missed · 过去式', 'miss 也有“没听到”的意思。刚才那段话已经说完，所以这里用过去式 missed。', '艾 米斯特 泽 拉斯特 帕特。'],
      ['Do you mean|we should|wait?', '您的意思是我们应该等等吗？', [['您的意思是', '吗'], '我们应该', '等等'],
        'Do you mean …?', '用这个开头核对理解。后面接完整陈述句 we should wait，主语 we 放在 should 前。', '杜 优 米恩 威 舒德 韦特？'],
      ['Thanks for|listening|to me.', '谢谢你听我说。', ['谢谢你', '听', '我说'],
        'Thanks for doing', 'for 是介词，后面接动词时要用 -ing 形式。listen 后面说听谁时，要加 to。', '桑克斯 佛 利森宁 图 米。'],
    ],
  },
  {
    id: 'grit', topic: '坚持练习', speaker: 'Angela Lee Duckworth',
    title: 'Grit: The power of passion and perseverance',
    slug: 'angela_lee_duckworth_grit_the_power_of_passion_and_perseverance',
    examples: [
      ['I made|a mistake|today.', '我今天犯了一个错误。', [['我', '犯了'], '一个错误', '今天'],
        'make a mistake', '英语里“犯错”用 make a mistake。说今天已经发生的事，make 变成过去式 made。', '艾 梅德 额 米斯泰克 特戴。'],
      ["I didn't|give up.", '我没有放弃。', ['我没有', '放弃'],
        "didn't + 动词原形", "didn't 已经表示过去的否定，后面用 give，不用 gave。give up 合起来是“放弃”。", '艾 迪登特 给夫 阿普。'],
      ['I practiced|until|I got it right.', '我一直练习，直到我做对了。', ['我一直练习', '直到', '我做对了'],
        'until + 句子', 'until 指出一个动作持续到何时。got it right 是 get it right 的过去式，表示“做对了”。', '艾 普拉克提斯特 昂提尔 艾 戈特 伊特 赖特。'],
      ["I'm getting|better|at English.", '我的英语正在进步。', [['我', '正在'], '进步', '的英语'],
        'get better at', 'at 后接进步的方面。am getting 表示变化正在发生，主语是 I，中文可以自然地说“我的英语”。', '艾姆 盖听 贝特 艾特 英格利什。'],
    ],
  },
  {
    id: 'ideas', topic: '发挥创意', speaker: 'Sir Ken Robinson',
    title: 'Do schools kill creativity?',
    slug: 'sir_ken_robinson_do_schools_kill_creativity',
    examples: [
      ['What if|we draw|a map?', '我们画一张地图怎么样？', ['怎么样', '我们画', '一张地图'],
        'What if …?', '提出设想时，可以用 What if 加一个陈述句。中文的“怎么样”放在句尾，英文把 What if 放在句首。', '沃特 伊夫 威 卓 额 麦普？'],
      ['There is|more than one way|to learn.', '学习的方法不止一种。', [null, '的方法不止一种', '学习'],
        'There is …', 'There is 用来引出存在的事物。more than one 后面接单数名词 way，所以这里用 is。', '泽尔 伊兹 莫尔 赞 万 韦 图 勒恩。'],
      ["Don't be afraid|to ask|questions.", '别害怕提问题。', ['别害怕', '提', '问题'],
        "Don't + 动词原形", "否定的祈使句用 Don't 起头。afraid 是形容词，前面需要 be，后面可用 to 说明怕做什么。", '东特 比 额弗雷德 图 阿斯克 奎斯琴兹。'],
      ['Your idea|might|work.', '你的想法也许行得通。', ['你的想法', '也许', '行得通'],
        'might 表示可能', 'might 后面接动词原形。work 在这里表示“奏效”，不需要加 s。', '尤尔 艾迪亚 麦特 沃克。'],
    ],
  },
  {
    id: 'stories', topic: '不同视角', speaker: 'Chimamanda Ngozi Adichie',
    title: 'The danger of a single story',
    slug: 'chimamanda_ngozi_adichie_the_danger_of_a_single_story',
    examples: [
      ['Tell me|about|your hometown.', '跟我聊聊你的家乡吧。', [['跟我聊聊', '吧'], null, '你的家乡'],
        'tell someone about …', 'tell 后面先说听的人 me，再用 about 引出话题。中文说“聊聊你的家乡”就够了。', '泰尔 米 额鲍特 尤尔 厚姆汤。'],
      ['What|was|it|like?', '那里以前是什么样的？', ['什么', '以前是', '那里', '样的'],
        'What was … like?', '这个句式问“……过去是什么样的”。like 在这里表示“像”，整个问法是在请对方描述。', '沃特 沃兹 伊特 莱克？'],
      ["I've never|heard|that story|before.", '我以前从没听过那个故事。', [['我', '从没'], '听过', '那个故事', '以前'],
        'have never + 过去分词', "I've 是 I have。never 表示从来没有，heard 是 hear 的过去分词，合起来谈截至现在的经历。", '艾夫 内沃 赫德 赞特 斯道瑞 比佛。'],
      ['Now|I see things|differently.', '现在我看事情的方式不同了。', ['现在', '我看事情', '的方式不同了'],
        'differently · 副词', 'differently 说明怎么看事情。形容词 different 形容事物，副词 differently 修饰动作。', '瑙 艾 西 辛兹 迪弗伦特利。'],
    ],
  },
]

for (const talk of talks) {
  talk.examples.push(...extraExamples[talk.id])
  talk.words = talk.examples.map(([split, meaning, pairs, title, explanation, soundHint], index) => ({
    id: `en-talk-${talk.id}-${index + 1}`,
    kind: 'phrase',
    language: 'en',
    word: split.replaceAll('|', ' '),
    meaning,
    soundHint,
    note: { split, pairs, title, explanation },
  }))
}
