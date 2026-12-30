<script setup>
import { computed, ref, watch } from 'vue'
import { useRouter } from 'vue-router'
import ModeSwitch from '@/components/ModeSwitch.vue'
import ScenePicker from '@/components/ScenePicker.vue'
import { difficulties, useVocabularyStore } from '@/stores/vocabulary'
import { useGameStore } from '@/stores/game'
import { formatTime } from '@/utils/vocabulary'

const vocab = useVocabularyStore()
const game = useGameStore()
const router = useRouter()
const starting = ref(false)
const error = ref('')
const best = computed(() => game.best[vocab.modeKey])
const isTalk = computed(() => vocab.isPhrases && vocab.bookId.startsWith('scene-ted-'))
const languages = [
  { id: 'en', name: '英语', icon: 'Aa' },
  { id: 'ja', name: '日语', icon: 'あ' },
]

function load() {
  error.value = ''
  vocab.load(vocab.language, vocab.sources[vocab.language]).catch(() => {})
}
watch(() => vocab.activeKey, load, { immediate: true })

function selectPhrases(type) {
  vocab.sources[vocab.language] = 'phrases'
  if (vocab.language === 'en') vocab.selectBook(vocab.lastLesson(type))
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
    <section class="panel" aria-labelledby="setup-title">
      <h1 id="setup-title">翻牌配对</h1>
      <img class="mascot" src="@/assets/mascot.svg" alt="" />

      <div class="setup">
        <fieldset>
          <legend>学习语言</legend>
          <div class="language-grid">
            <button
              v-for="lang in languages"
              :key="lang.id"
              type="button"
              class="option language-option"
              :aria-pressed="vocab.language === lang.id"
              :disabled="starting"
              @click="vocab.language = lang.id"
            >
              <span class="language-icon" :lang="lang.id" aria-hidden="true">{{ lang.icon }}</span>
              {{ lang.name }}
              <span class="check" aria-hidden="true"></span>
            </button>
          </div>
        </fieldset>

        <div role="group" aria-labelledby="content-title">
          <div class="content-heading">
            <h2 id="content-title">练习内容</h2>
            <div class="switch-group source-tabs" role="group" aria-label="内容类型">
              <button type="button" :aria-pressed="!vocab.isPhrases" :disabled="starting" @click="vocab.sources[vocab.language] = 'words'">单词词库</button>
              <button type="button" :aria-pressed="vocab.isPhrases && !isTalk" :disabled="starting" @click="selectPhrases('daily')">场景会话</button>
              <button v-if="vocab.language === 'en'" type="button" :aria-pressed="isTalk" :disabled="starting" @click="selectPhrases('ted')">TED 演讲</button>
            </div>
          </div>
          <div v-if="vocab.loading[vocab.activeKey]" class="load-state" role="status">正在加载词库…</div>
          <div v-else-if="vocab.errors[vocab.activeKey]" class="load-state error" role="alert">
            {{ vocab.errors[vocab.activeKey] }}
            <button type="button" class="text-button" @click="load">重试</button>
          </div>
          <div v-else-if="vocab.isPhrases && vocab.currentBook" class="scene-row">
            <ScenePicker :books="vocab.books" :current="vocab.currentBook" :disabled="starting" @select="vocab.selectBook($event.id)" />
            <RouterLink class="scene-link" :to="{ name: 'phrases', params: { language: vocab.language, scene: vocab.currentBook.scene } }">点读卡片</RouterLink>
            <RouterLink class="scene-link" :to="{ name: 'sentences', params: { language: vocab.language, scene: vocab.currentBook.scene } }">直接拼句</RouterLink>
          </div>
          <div v-else class="book-grid" :class="{ categories: vocab.language === 'ja' }">
            <button
              v-for="book in vocab.books"
              :key="book.id"
              type="button"
              class="option book-option"
              :aria-pressed="vocab.bookId === book.id"
              :disabled="starting"
              @click="vocab.selectBook(book.id)"
            >
              <svg v-if="vocab.activeKey === 'en'" class="book-icon" viewBox="0 0 40 50" fill="none" stroke="var(--text)" stroke-width="2.3" stroke-linejoin="round" aria-hidden="true">
                <rect x="3" y="2" width="34" height="44" rx="5" fill="currentColor" />
                <path d="M9 2h23q5 0 5 5v30H9z" fill="white" opacity=".2" />
                <path d="M9 4V37" opacity=".5" />
                <path d="M8 37h28v8H8a4 4 0 0 1 0-8Z" fill="#fffdf2" />
                <path d="M23 38h7v10l-3.5-2-3.5 2z" fill="#ffd452" stroke-width="1.6" />
                <path d="M16 13h14m-14 6h9" stroke="white" stroke-width="3" stroke-linecap="round" />
              </svg>
              <span>
                {{ book.title }}
                <small>{{ book.count.toLocaleString('zh-CN') }} 词</small>
              </span>
            </button>
          </div>
        </div>

        <div role="group" aria-labelledby="level-title">
          <div class="content-heading">
            <h2 id="level-title">游戏难度</h2>
            <p class="record">
              <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="#96581f" stroke-width="1.7" stroke-linejoin="round" stroke-linecap="round" aria-hidden="true">
                <path d="M6 5H2v2q0 5 5 5M18 5h4v2q0 5-5 5M12 15v5M8 21h8" />
                <path d="M6 3h12v5a6 7 0 0 1-12 0z" fill="#ffd553" />
              </svg>
              最佳成绩
              <strong v-if="best">{{ best.moves }} 步 · {{ formatTime(best.seconds) }}</strong>
              <span v-else>暂无记录</span>
            </p>
          </div>
          <div class="difficulty-grid">
            <button
              v-for="(d, index) in difficulties"
              :key="d.pairs"
              type="button"
              class="option difficulty-option"
              :aria-pressed="vocab.pairs === d.pairs"
              :disabled="starting"
              @click="vocab.pairs = d.pairs"
            >
              <svg class="level" viewBox="0 0 32 32" fill="none" stroke="var(--text)" stroke-width="2.2" stroke-linejoin="round" stroke-linecap="round" aria-hidden="true">
                <g v-if="index === 0">
                  <path d="M16 20Q-1 22 2 7q15-1 14 13Z" fill="#9cdb58" />
                  <path d="M16 18Q13 2 30 3q2 17-14 15Z" fill="#56ce80" />
                  <path d="m9 13 7 7v8m0-9 8-10" />
                </g>
                <path v-else-if="index === 1" d="M18 1 4 19h10l-1 12 15-19H18l3-11Z" fill="#ffcb39" />
                <g v-else>
                  <path d="M13 1q10 4 10 14l4-6c5 11 1 21-11 21C2 30 1 17 8 10l2 5q5-5 3-14Z" fill="#ff7357" />
                  <path d="M16 14q12 12 0 14-9-2 0-14Z" fill="#ffdc4f" stroke="none" />
                </g>
              </svg>
              {{ d.label }}
              <small>{{ vocab.roundSize(vocab.currentBook, d.pairs) }} 对</small>
            </button>
          </div>
        </div>

        <p v-if="error" class="error" role="alert">{{ error }}</p>
        <div class="launch">
          <ModeSwitch :disabled="starting" />
          <button type="button" class="button primary start-button" :disabled="starting || !vocab.currentBook || vocab.loading[vocab.activeKey]" @click="start">
            <svg width="24" height="24" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
              <path d="M5 4a2 2 0 0 1 3-2l13 8a2.3 2.3 0 0 1 0 4L8 22a2 2 0 0 1-3-2Z" />
            </svg>
            {{ starting ? '正在开始…' : vocab.isPhrases ? '配对＋拼句' : vocab.faceUp ? '开始配对' : '开始翻牌' }}
          </button>
        </div>
      </div>
    </section>
  </main>
</template>

<style scoped>
.home {
  --pad: clamp(14px, 4vw, 34px);
  --gap: clamp(8px, 1.6vw, 14px);
  max-width: 756px;
  flex: 1;
  display: grid;
  grid-template-columns: minmax(0, 1fr);
  align-content: center;
  padding-block: clamp(74px, 12svh, 112px) 14px;
}
.panel { position: relative; }
h1 {
  position: absolute;
  left: 50%;
  top: 0;
  transform: translate(-50%, -46%);
  width: min(54%, 360px);
  aspect-ratio: 360 / 96;
  background: url('@/assets/ribbon.svg') center / contain no-repeat;
  display: grid;
  place-items: center;
  padding-bottom: .65em;
  font-size: clamp(19px, 4.4vw, 31px);
  font-weight: 850;
  letter-spacing: .08em;
  color: white;
  -webkit-text-stroke: .035em;
  text-shadow: 0 3px #2054b3;
  filter: drop-shadow(0 4px #253c631c);
}
.mascot {
  width: 20%;
  max-width: 14svh;
  position: absolute;
  right: 3%;
  top: 0;
  transform: translateY(-88%);
  pointer-events: none;
}
.record { display: flex; flex-wrap: wrap; align-items: center; gap: 6px; font-weight: 550; font-size: 13px; }
.record span { color: var(--muted); }
.record strong { font-variant-numeric: tabular-nums; }
.setup {
  display: grid;
  grid-template-columns: minmax(0, 1fr);
  gap: clamp(16px, 2.7svh, 24px);
  padding: 50px var(--pad) clamp(28px, 4svh, 38px);
}
fieldset, legend { padding: 0; border: 0; margin: 0; min-width: 0; }
legend, h2 { font-size: 17px; font-weight: 750; }
legend, .content-heading { margin-bottom: 11px; }
.content-heading { display: flex; align-items: center; justify-content: space-between; flex-wrap: wrap; gap: 6px; }
.language-grid, .book-grid, .difficulty-grid {
  display: grid;
  grid-template-columns: repeat(3, minmax(0, 1fr));
  gap: var(--gap);
}
.language-grid { grid-template-columns: repeat(2, minmax(0, 1fr)); }
.option {
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 12px;
  padding: 12px;
  background: white;
  border: 2px solid #cfdef3;
  border-radius: 16px;
  box-shadow: 0 3px #dfeaf9;
  font-size: 17px;
  font-weight: 700;
  transition: border-color .15s, background .15s, box-shadow .15s, transform .15s;
}
.option:hover:not(:disabled) { border-color: #7fb3ff; transform: translateY(-2px); }
.option[aria-pressed="true"] {
  background: var(--soft);
  border-color: var(--accent);
  color: #245ac4;
  box-shadow: 0 3px #3978e9, inset 0 2px white;
}
.option:active:not(:disabled) { transform: translateY(3px); box-shadow: none; }
.option small { color: var(--muted); font-size: 13px; font-weight: 500; }
.language-option { padding: 10px 18px; justify-content: flex-start; }
.language-icon {
  display: grid;
  place-items: center;
  width: 38px;
  height: 38px;
  border-radius: 10px;
  color: white;
  background: #438bfd;
  box-shadow: inset 0 -3px #2664db;
  font: 800 20px ui-rounded, system-ui, sans-serif;
  transform: rotate(-6deg);
}
.language-icon[lang="ja"] { background: #ff8585; box-shadow: inset 0 -3px #e95c66; transform: rotate(6deg); }
.check { margin-left: auto; width: 20px; height: 20px; border-radius: 50%; border: 2px solid var(--line); }
[aria-pressed="true"] .check { background: var(--accent); border-color: var(--accent); }
[aria-pressed="true"] .check::after {
  content: '';
  display: block;
  width: 8px;
  height: 4px;
  margin: 4px auto;
  border: solid white;
  border-width: 0 0 2px 2px;
  transform: rotate(-45deg);
}
.book-option { padding-block: 13px; text-align: left; }
.book-icon { width: 35px; color: #2ebe88; transform: rotate(-8deg); }
.book-option:nth-child(2) .book-icon { color: #3985ed; }
.book-option:nth-child(3) .book-icon { color: #9761e2; }
.book-option small { display: block; margin-top: 2px; }
.categories { grid-template-columns: repeat(4, minmax(0, 1fr)); gap: 8px; }
.categories .book-option { font-size: 14px; padding: 11px 4px; text-align: center; }
.categories small { display: inline; margin-left: 4px; font-size: 12px; white-space: nowrap; }
.scene-row { display: flex; gap: var(--gap); align-items: center; }
.scene-link { display: grid; place-items: center; font-size: 14px; font-weight: 650; color: #245ac4; text-decoration: none; min-height: 46px; background: var(--soft); border-radius: 12px; padding-inline: 13px; }
.scene-link:hover { background: #d6eaff; }
@media (max-width: 440px) {
  .scene-row :deep(.trigger svg:first-child) { display: none; }
  .scene-link { font-size: 13px; padding-inline: 6px; min-height: 42px; }
  .content-heading:has(.source-tabs) h2 { position: absolute; clip-path: inset(50%); }
  .source-tabs { width: 100%; }
}
@media (max-width: 365px) {
  .scene-row :deep(.trigger span) { display: none; }
}
.difficulty-option { gap: 9px; min-height: 56px; }
.level { width: 26px; }
.launch { display: flex; gap: var(--gap); align-items: center; }
.start-button {
  min-height: 60px;
  flex: 1;
  padding-inline: 6px;
  font-size: 21px;
  letter-spacing: .05em;
  border-width: 3px;
  border-radius: 22px;
}
.load-state { padding: 26px 12px; text-align: center; background: var(--soft); border-radius: 12px; font-size: 14px; }
@media (max-width: 730px) {
  .categories small { display: none; }
}
@media (min-width: 571px) and (max-height: 800px) {
  .home { padding-block: 9svh 4px; }
  .setup { gap: 16px; padding-block: 44px 26px; }
  legend, .content-heading { margin-bottom: 8px; }
  .language-option { padding-block: 7px; }
  .book-option { padding-block: 10px; }
  .categories .book-option { padding-block: 7px; }
  .start-button { margin-top: 1px; min-height: 54px; }
}
@media (max-width: 570px) {
  .home { padding-block: 56px 4px; }
  h1 { width: 64%; }
  .mascot { width: 21%; right: 1%; }
  .record { gap: 4px; font-size: 12px; }
  .record svg { width: 16px; }
  .setup { gap: 19px; padding-block: 9vw 24px; }
  legend, h2 { font-size: 15px; }
  legend, .content-heading { margin-bottom: 8px; }
  .option { gap: 7px; font-size: 15px; padding: 10px 5px; border-radius: 13px; }
  .option small { font-size: 12px; }
  .language-option { padding-inline: 10px; }
  .language-icon { width: 31px; height: 31px; font-size: 17px; }
  .check { transform: scale(.9); }
  .book-option { flex-direction: column; text-align: center; gap: 5px; }
  .book-icon { width: 25px; }
  .categories { grid-template-columns: repeat(3, minmax(0, 1fr)); }
  .categories .book-option { font-size: 13px; padding-inline: 2px; }
  .source-tabs button { padding-inline: 7px; }
  .difficulty-option { display: grid; grid-template-columns: auto auto; gap: 2px 5px; }
  .difficulty-option small { grid-column: 1 / -1; }
  .level { width: 20px; }
  .start-button { min-height: 50px; font-size: 16px; gap: 5px; margin-top: 2px; border-width: 2px; }
  .start-button svg { width: 18px; }
}
@media (max-width: 360px) {
  .categories .book-option { font-size: 12px; }
  .source-tabs button { padding-inline: 5px; font-size: 12px; }
  .start-button svg { display: none; }
}
@media (max-width: 570px) and (max-height: 720px) {
  .home { padding-top: 48px; }
  .mascot { max-width: 72px; }
  .setup { gap: 13px; }
  legend, .content-heading { margin-bottom: 6px; }
  .option, .categories .book-option { padding-block: 6px; }
  .book-option { gap: 2px; }
  .start-button { padding-block: 8px; }
}
@media (max-width: 570px) and (max-height: 610px) {
  .home { padding-top: 40px; }
  .mascot { max-width: 60px; }
  .difficulty-option { display: flex; min-height: 40px; }
  .level { display: none; }
  .start-button { min-height: 44px; padding-block: 6px; }
}
@media (prefers-reduced-motion: no-preference) {
  .mascot { animation: peek .5s ease-out; }
  .option[aria-pressed="true"] svg { animation: bounce .3s ease-out; }
}
@keyframes peek {
  0% { transform: translateY(-70%) rotate(-7deg); opacity: 0; }
  75% { transform: translateY(-92%) rotate(3deg); }
}
@keyframes bounce {
  50% { scale: 1.17; rotate: 8deg; }
}
</style>
