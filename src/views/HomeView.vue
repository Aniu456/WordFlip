<script setup>
import { computed, onMounted, ref, watch } from 'vue'
import { useRouter } from 'vue-router'
import { difficulties, useVocabularyStore } from '@/stores/vocabulary'
import { useGameStore } from '@/stores/game'
import { formatTime } from '@/utils/vocabulary'

const vocab = useVocabularyStore()
const game = useGameStore()
const router = useRouter()
const starting = ref(false)
const error = ref('')

function load() {
  vocab.load(vocab.language, vocab.sources[vocab.language]).catch(() => {})
}
onMounted(() => load())
watch(() => vocab.activeKey, () => {
  error.value = ''
  load()
})

const availableDifficulties = computed(() =>
  difficulties.map((d) => {
    const n = vocab.roundSize(vocab.currentBook, d.pairs)
    return { ...d, actual: n, description: n * 2 + ' 张卡片' }
  }),
)

function setSource(source) {
  vocab.sources[vocab.language] = source
}

async function start() {
  if (starting.value) return
  starting.value = true
  error.value = ''
  try {
    await game.start()
    await router.push({ name: 'game' })
  } catch (e) {
    error.value = e.message?.startsWith('当前') ? e.message : '无法开始游戏，请重新加载词库后再试。'
  } finally {
    starting.value = false
  }
}
</script>

<template>
  <main class="container home">
    <section class="hero">
      <div>
        <p class="eyebrow">每天一点，记得更多</p>
        <h1>翻开卡片，<br /><span>记住新单词。</span></h1>
        <p class="intro">将单词与中文释义一一配对。<br />在轻松的翻牌游戏中，学习英语和日语。</p>
      </div>
      <div class="hero-art" aria-hidden="true">
        <div class="mini mini-back">A</div>
        <div class="mini mini-left"><small>English</small><strong>learn</strong><span>/lɜːrn/</span><em>学习</em></div>
        <div class="mini mini-right"><small>日本語</small><strong lang="ja">言葉</strong><span lang="ja">ことば</span><em>语言；词语</em></div>
        <span class="art-spark">✦</span>
      </div>
    </section>

    <section class="setup panel" aria-labelledby="setup-title">
      <div class="section-heading">
        <div>
          <h2 id="setup-title">开始一局游戏</h2>
          <p>选择语言、词库和难度，每局都会随机抽取单词。</p>
        </div>
      </div>

      <fieldset>
        <legend><span>01</span> 选择语言</legend>
        <div class="language-grid">
          <button type="button" class="language-option" :class="{ selected: vocab.language === 'en' }" :aria-pressed="vocab.language === 'en'" :disabled="starting" @click="vocab.language = 'en'">
            <span class="language-icon">Aa</span>
            <span><strong>英语</strong><small>English · 四六级与托福词汇</small></span>
            <span class="radio-dot"></span>
          </button>
          <button type="button" class="language-option" :class="{ selected: vocab.language === 'ja' }" :aria-pressed="vocab.language === 'ja'" :disabled="starting" @click="vocab.language = 'ja'">
            <span class="language-icon japanese" lang="ja">あ</span>
            <span><strong>日语</strong><small>日本語 · N5–N4 常用词汇</small></span>
            <span class="radio-dot"></span>
          </button>
        </div>
      </fieldset>

      <fieldset>
        <legend><span>02</span> 选择词库</legend>
        <div class="source-tabs" role="group" aria-label="学习内容">
          <button type="button" :class="{ active: !vocab.isPhrases }" :aria-pressed="!vocab.isPhrases" :disabled="starting" @click="setSource('words')">单词词库</button>
          <button type="button" :class="{ active: vocab.isPhrases }" :aria-pressed="vocab.isPhrases" :disabled="starting" @click="setSource('phrases')">场景会话</button>
        </div>
        <div v-if="vocab.loading[vocab.activeKey]" class="load-state" role="status">正在加载词库…</div>
        <div v-else-if="vocab.errors[vocab.activeKey]" class="load-state error" role="alert">
          {{ vocab.errors[vocab.activeKey] }}
          <button type="button" class="text-button" @click="load()">重试</button>
        </div>
        <div v-else class="book-grid" :class="{ categories: vocab.language === 'ja' && !vocab.isPhrases, scenes: vocab.isPhrases }">
          <button
            v-for="book in vocab.books"
            :key="book.id"
            type="button"
            class="book-option"
            :class="{ selected: vocab.bookId === book.id }"
            :aria-pressed="vocab.bookId === book.id"
            :disabled="starting"
            @click="vocab.selectBook(book.id)"
          >
            <span class="book-subtitle" v-if="vocab.language === 'en' && !vocab.isPhrases">{{ book.subtitle }}</span>
            <strong>{{ book.title }}</strong>
            <small>{{ book.count.toLocaleString('zh-CN') }} {{ vocab.isPhrases ? '句' : '个单词' }}</small>
          </button>
        </div>
        <div v-if="vocab.isPhrases && vocab.currentBook" class="scene-link">
          <span>每局随机抽取句子；想按对话顺序学习，可以先看点读卡片。</span>
          <RouterLink :to="{ name: 'phrases', params: { language: vocab.language, scene: vocab.currentBook.scene === 'all' ? 'restaurant' : vocab.currentBook.scene } }">查看点读卡片 →</RouterLink>
        </div>
      </fieldset>

      <fieldset>
        <legend><span>03</span> 选择难度</legend>
        <div class="difficulty-grid">
          <button
            v-for="d in availableDifficulties"
            :key="d.pairs"
            type="button"
            class="difficulty-option"
            :class="{ selected: vocab.pairs === d.pairs }"
            :aria-pressed="vocab.pairs === d.pairs"
            :disabled="starting"
            @click="vocab.pairs = d.pairs"
          >
            <strong>{{ d.label }}</strong>
            <span>{{ d.actual }} 对 <small>· {{ d.description }}</small></span>
          </button>
        </div>
      </fieldset>

      <p v-if="vocab.isPhrases && vocab.currentBook && vocab.currentBook.count < 12" class="difficulty-note">每个场景有 {{ vocab.currentBook.count }} 句，挑战模式使用该场景的全部句子；选择「全部场景」可玩 12 对。</p>
      <p v-if="error" class="error" role="alert">{{ error }}</p>
      <div class="start-row">
        <div class="record">
          <span class="record-label">当前模式最佳成绩</span>
          <strong v-if="game.best[vocab.modeKey]">
            {{ game.best[vocab.modeKey].moves }} 步 <span>·</span> {{ formatTime(game.best[vocab.modeKey].seconds) }}
          </strong>
          <span v-else class="muted">还没有记录，来挑战第一次吧</span>
        </div>
        <button type="button" class="button primary start-button" :disabled="starting || !vocab.currentBook || vocab.loading[vocab.activeKey]" @click="start">
          {{ starting ? '正在开始…' : '开始翻牌' }} <span aria-hidden="true">→</span>
        </button>
      </div>
    </section>

    <section class="how-to" aria-label="游戏玩法">
      <div><span>1</span><p><strong>翻开两张卡片</strong><small>首次翻牌时开始计时。</small></p></div>
      <div><span>2</span><p><strong>匹配单词与释义</strong><small>配对成功的卡片会保持翻开。</small></p></div>
      <div><span>3</span><p><strong>完成并复习</strong><small>结束后回顾本局出现的单词。</small></p></div>
    </section>
  </main>
</template>

<style scoped>
.hero {
  display: grid;
  grid-template-columns: 1.15fr .85fr;
  align-items: center;
  gap: 30px;
  padding: 42px 8px 38px;
}
.eyebrow { color: var(--accent); font-weight: 650; font-size: 13px; letter-spacing: .12em; margin-bottom: 14px; }
h1 { font-size: clamp(36px, 5vw, 54px); line-height: 1.2; letter-spacing: -.035em; font-weight: 750; }
h1 span { color: var(--accent); }
.intro { margin-top: 18px; color: var(--muted); font-size: 16px; line-height: 1.8; }
.hero-art { height: 235px; position: relative; max-width: 390px; width: 100%; justify-self: center; }
.mini {
  position: absolute;
  width: 145px;
  height: 184px;
  border-radius: 20px;
  background: white;
  border: 1px solid var(--line);
  box-shadow: 0 16px 35px rgba(38, 64, 48, .12);
  display: flex;
  flex-direction: column;
  align-items: center;
  padding-top: 25px;
}
.mini small { align-self: flex-start; margin-left: 18px; font-size: 11px; color: var(--muted); }
.mini strong { font-size: 39px; margin-top: 20px; line-height: 1.2; }
.mini span { font-size: 13px; color: var(--muted); margin-top: 5px; }
.mini em { font-style: normal; font-size: 13px; margin-top: auto; margin-bottom: 20px; padding: 4px 12px; background: var(--soft); border-radius: 20px; }
.mini-left { left: 8%; top: 29px; transform: rotate(-12deg); }
.mini-right { right: 8%; top: 15px; transform: rotate(10deg); background: #fff9ed; }
.mini-back { left: 35%; top: 3px; background: var(--accent); border-color: var(--accent); align-items: center; justify-content: center; color: white; font-size: 50px; }
.art-spark { position: absolute; right: 0; bottom: 16px; color: #d4a453; font-size: 29px; }
.setup { padding: 30px 32px; }
.section-heading h2 { font-size: 22px; letter-spacing: -.02em; }
.section-heading p { color: var(--muted); margin-top: 7px; font-size: 14px; }
fieldset { border: 0; padding: 0; margin: 25px 0 0; min-width: 0; }
legend { font-size: 15px; font-weight: 650; margin-bottom: 12px; padding: 0; }
legend span { color: var(--accent); font-size: 12px; margin-right: 7px; font-variant-numeric: tabular-nums; }
.language-grid { display: grid; grid-template-columns: 1fr 1fr; gap: 12px; }
.language-option, .book-option, .difficulty-option {
  border: 1px solid var(--line);
  background: #fff;
  border-radius: 13px;
  text-align: left;
  transition: border-color .15s, background .15s, box-shadow .15s;
}
.language-option { display: flex; align-items: center; gap: 14px; padding: 15px 17px; }
.language-icon { width: 46px; height: 46px; border-radius: 12px; background: var(--soft); color: var(--accent); display: grid; place-items: center; font-family: Georgia, serif; font-size: 23px; flex: none; }
.language-icon.japanese { background: #f8eedc; color: #a87532; font-family: "Hiragino Sans", sans-serif; }
.language-option strong, .language-option small { display: block; }
.language-option strong { font-size: 17px; }
.language-option small { color: var(--muted); font-size: 12px; margin-top: 3px; }
.radio-dot { margin-left: auto; width: 18px; height: 18px; border: 1.5px solid #d5dbd5; border-radius: 50%; flex: none; }
.selected { border-color: var(--accent) !important; background: #f0f6ef !important; box-shadow: inset 0 0 0 1px var(--accent); }
.selected .radio-dot { border: 5px solid var(--accent); background: white; }
.book-grid, .difficulty-grid { display: grid; grid-template-columns: repeat(3, 1fr); gap: 10px; }
.book-grid.categories { grid-template-columns: repeat(5, 1fr); }
.book-option { padding: 14px 16px; display: flex; flex-direction: column; gap: 5px; }
.book-subtitle { font-size: 11px; color: var(--accent); font-weight: 650; letter-spacing: .08em; }
.book-option strong { font-size: 16px; }
.book-option small { color: var(--muted); font-size: 12px; white-space: nowrap; }
.categories .book-option { padding: 12px 10px; }
.categories .book-option strong { font-size: 14px; }
.difficulty-option { padding: 13px 16px; display: flex; align-items: baseline; justify-content: space-between; gap: 8px; }
.difficulty-option strong { font-size: 15px; }
.difficulty-option > span { font-size: 13px; color: var(--muted); }
.difficulty-option small { font-size: 12px; }
.language-option:hover:not(:disabled), .book-option:hover:not(:disabled), .difficulty-option:hover:not(:disabled) { border-color: var(--accent); }
.start-row { display: flex; justify-content: space-between; align-items: center; gap: 16px; margin-top: 28px; padding-top: 23px; border-top: 1px solid var(--line); }
.record { display: flex; flex-direction: column; gap: 5px; font-size: 14px; }
.record-label { color: var(--muted); font-size: 12px; }
.record strong { font-weight: 650; }
.start-button { min-width: 180px; padding: 14px 25px; }
.load-state { padding: 25px; text-align: center; background: var(--soft); border-radius: 12px; font-size: 14px; }
.how-to { display: grid; grid-template-columns: repeat(3, 1fr); gap: 20px; padding: 27px 8px 8px; }
.how-to > div { display: flex; gap: 11px; align-items: flex-start; }
.how-to span { display: grid; place-items: center; width: 25px; height: 25px; border: 1px solid var(--line); border-radius: 50%; font-size: 12px; color: var(--muted); flex: none; }
.how-to strong, .how-to small { display: block; }
.how-to strong { font-size: 13px; font-weight: 600; }
.how-to small { color: var(--muted); font-size: 12px; margin-top: 4px; }
@media (max-width: 760px) {
  .book-grid.categories { grid-template-columns: repeat(3, 1fr); }
  .difficulty-option small { display: none; }
}
@media (max-width: 600px) {
  .hero { padding: 25px 2px 23px; grid-template-columns: 1fr; }
  .hero-art { display: none; }
  h1 { font-size: 32px; }
  .intro { font-size: 14px; margin-top: 12px; }
  .intro br { display: none; }
  .setup { padding: 21px 16px; }
  .section-heading h2 { font-size: 20px; }
  fieldset { margin-top: 22px; }
  .language-grid { gap: 9px; }
  .language-option { padding: 12px 10px; gap: 9px; }
  .language-icon { width: 34px; height: 36px; font-size: 18px; border-radius: 9px; }
  .language-option strong { font-size: 15px; }
  .language-option small, .radio-dot { display: none; }
  .book-grid { gap: 8px; }
  .book-grid.categories { grid-template-columns: repeat(2, 1fr); }
  .book-option { padding: 12px 9px; }
  .book-option strong { font-size: 14px; }
  .book-option small { font-size: 11px; }
  .difficulty-grid { gap: 8px; }
  .difficulty-option { flex-direction: column; gap: 5px; padding: 12px 10px; }
  .start-row { flex-direction: column; align-items: stretch; margin-top: 23px; padding-top: 18px; }
  .record { flex-direction: row; justify-content: space-between; align-items: center; gap: 10px; }
  .start-button { width: 100%; }
  .how-to { grid-template-columns: 1fr; gap: 15px; }
}
.source-tabs { display: inline-flex; gap: 4px; padding: 4px; margin-bottom: 12px; background: #f3f3ec; border-radius: 11px; }
.source-tabs button { border: 0; border-radius: 8px; background: transparent; padding: 8px 16px; font-size: 14px; color: var(--muted); }
.source-tabs button.active { background: white; color: var(--accent); font-weight: 650; box-shadow: 0 1px 4px rgba(39,57,47,.1); }
.scene-link { display: flex; flex-wrap: wrap; justify-content: space-between; gap: 8px 16px; margin-top: 12px; font-size: 13px; color: var(--muted); }
.scene-link a { color: var(--accent); font-weight: 600; text-decoration: none; }
.difficulty-note { margin-top: 10px; color: var(--muted); font-size: 12px; }
@media (min-width: 761px) {
  .book-grid.scenes { grid-template-columns: repeat(4, 1fr); }
}
@media (max-width: 600px) {
  .book-grid.scenes { grid-template-columns: repeat(2, 1fr); }
}
</style>
