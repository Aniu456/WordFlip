<script setup>
import { computed, onBeforeUnmount, ref, watch } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import PronunciationList from '@/components/PronunciationList.vue'
import ModeSwitch from '@/components/ModeSwitch.vue'
import ScenePicker from '@/components/ScenePicker.vue'
import SentencePractice from '@/components/SentencePractice.vue'
import { useVocabularyStore } from '@/stores/vocabulary'
import { useGameStore } from '@/stores/game'
import { stopSpeaking } from '@/utils/speech'

const route = useRoute()
const router = useRouter()
const vocab = useVocabularyStore()
const game = useGameStore()
const starting = ref(false)
const error = ref('')
const page = ref(0)
const pageSize = 10

const language = computed(() =>
  route.params.language === 'ja' || route.params.language === 'en'
    ? route.params.language
    : vocab.language,
)
const data = computed(() => vocab.data[language.value + '-phrases'])
const scenes = computed(() => data.value?.books || [])
const currentScene = computed(() =>
  scenes.value.find((s) => s.scene === route.params.scene) || scenes.value[0] || null,
)
const phrases = computed(() =>
  currentScene.value
    ? vocab.bookWords(language.value, currentScene.value.id)
    : [],
)
const loadError = computed(() => vocab.errors[language.value + '-phrases'])
const talk = computed(() => currentScene.value?.talk)
const pageCount = computed(() => Math.ceil(phrases.value.length / pageSize))
const visible = computed(() => phrases.value.slice(page.value * pageSize, (page.value + 1) * pageSize))

function changePage(delta) {
  stopSpeaking()
  page.value += delta
  document.getElementById('scene-title')?.focus()
  window.scrollTo(0, 0)
}

function load() {
  vocab.load(language.value, 'phrases').catch(() => {})
}

watch(
  [language, () => route.params.scene, () => route.name],
  () => {
    stopSpeaking()
    page.value = 0
    error.value = ''
    vocab.language = language.value
    load()
  },
  { immediate: true },
)

watch(currentScene, (scene) => {
  if (scene) {
    vocab.sources[language.value] = 'phrases'
    vocab.phraseSelections[language.value] = scene.id
  }
}, { immediate: true })

function selectLanguage(lang) {
  const preferred = vocab.phraseSelections[lang] || 'scene-restaurant'
  const scene = preferred.replace(/^scene-/, '')
  router.push({ name: 'phrases', params: { language: lang, scene } })
}
function selectCategory(type) {
  selectScene({ scene: vocab.lastLesson(type).replace(/^scene-/, '') })
}
function selectScene(scene) {
  router.push({ name: 'phrases', params: { language: language.value, scene: scene.scene } })
}

async function play() {
  if (!currentScene.value || starting.value) return
  starting.value = true
  error.value = ''
  try {
    await game.start()
    await router.push({ name: 'game' })
  } catch {
    error.value = '无法开始游戏，请重试。'
  } finally {
    starting.value = false
  }
}

onBeforeUnmount(stopSpeaking)
</script>

<template>
  <SentencePractice
    v-if="route.name === 'sentences' && currentScene" :key="route.path"
    :words="phrases" :book="currentScene" :language="language"
  />
  <main v-else class="container phrases-page">
    <div class="page-heading">
      <h1>{{ route.name === 'sentences' ? '听音拼句' : '点读卡片' }}</h1>
      <div class="switch-group language-tabs" role="group" aria-label="选择语言">
        <button type="button" :aria-pressed="language === 'en'" @click="selectLanguage('en')">英语</button>
        <button type="button" :aria-pressed="language === 'ja'" @click="selectLanguage('ja')">日语</button>
      </div>
    </div>

    <div v-if="loadError" class="panel state" role="alert">
      <p class="error">{{ loadError }}</p>
      <button type="button" class="text-button" @click="load">重试</button>
    </div>
    <div v-else-if="!data" class="panel state muted" role="status">正在加载场景会话…</div>
    <template v-else-if="currentScene">
      <nav class="scene-list" aria-label="选择主题">
        <div v-if="language === 'en'" class="switch-group source-tabs" role="group" aria-label="内容类型">
          <button type="button" :aria-pressed="!talk" @click="selectCategory('daily')">场景会话</button>
          <button type="button" :aria-pressed="!!talk" @click="selectCategory('ted')">TED 演讲</button>
        </div>
        <ScenePicker :books="scenes" :current="currentScene" @select="selectScene" />
        <RouterLink class="button primary" :to="{ name: 'sentences', params: { language, scene: currentScene.scene } }">直接拼句</RouterLink>
      </nav>
      <aside v-if="talk" class="talk">
        <div>
          <h2 lang="en">{{ talk.title }}</h2>
          <p lang="en">{{ talk.speaker }}</p>
        </div>
        <a :href="'https://www.ted.com/talks/' + talk.slug" target="_blank" rel="noopener noreferrer" @click="stopSpeaking">
          <svg viewBox="0 0 24 24" width="20" height="20" aria-hidden="true"><path fill="currentColor" d="M5 4a2 2 0 0 1 3-2l13 8a2.3 2.3 0 0 1 0 4L8 22a2 2 0 0 1-3-2Z"/></svg>
          去 TED 看演讲 ↗
        </a>
      </aside>
      <PronunciationList :words="visible" :offset="page * pageSize" aria-labelledby="scene-title">
        <h2 id="scene-title" tabindex="-1">{{ talk ? '原创例句' : currentScene.title }} <small>合成语音</small></h2>
        <select v-if="pageCount > 1" :value="page" aria-label="跳转到点读页" @change="changePage(Number($event.target.value) - page)">
          <option v-for="n in pageCount" :key="n" :value="n - 1">第 {{ n }} / {{ pageCount }} 页</option>
        </select>
      </PronunciationList>
      <nav v-if="pageCount > 1" class="pagination" aria-label="点读翻页">
        <button type="button" class="button secondary" :disabled="page === 0" @click="changePage(-1)">上一页</button>
        <strong aria-live="polite">{{ page + 1 }} / {{ pageCount }}</strong>
        <button type="button" class="button secondary" :disabled="page + 1 === pageCount" @click="changePage(1)">下一页</button>
      </nav>
      <p v-if="error" class="error" role="alert">{{ error }}</p>
      <div class="practice">
        <ModeSwitch :disabled="starting" />
        <button type="button" class="button primary" :disabled="starting" @click="play">配对＋听音拼句</button>
        <RouterLink to="/" class="button secondary">返回首页</RouterLink>
      </div>
    </template>
  </main>
</template>

<style scoped>
.phrases-page { max-width: 898px; padding-top: 12px; }
.page-heading { display: flex; justify-content: space-between; align-items: center; margin-bottom: 18px; }
h1 { font-size: clamp(24px, 4.6vw, 32px); text-shadow: 0 2px white; }
.language-tabs { border: 2px solid var(--text); background: white; box-shadow: 0 2px var(--text); }
.language-tabs button { min-width: 60px; }
.scene-list, .pagination { display: flex; align-items: center; gap: 14px; margin-bottom: 18px; }
.pagination { justify-content: center; margin: 24px 0 0; }
.scene-list .button, .pagination .button { padding: 10px 18px; font-size: 15px; }
.source-tabs { background: white; border: 2px solid #608fda; box-shadow: 0 3px #c6ddff; }
.talk { display: flex; gap: 14px; justify-content: space-between; align-items: center; padding: 13px 18px; background: #fff; border: 2px solid #78a5dd; border-radius: 16px; margin-bottom: 16px; }
.talk p { font-size: 13px; color: var(--muted); margin-top: 3px; }
.talk h2 { font-size: 17px; line-height: 1.35; }
.talk a { flex: none; font-size: 14px; color: #2056b6; background: var(--soft); padding: 10px 14px; border-radius: 12px; display: inline-flex; gap: 6px; align-items: center; font-weight: 650; text-decoration: none; }
.talk a:hover { text-decoration: underline; }
.talk svg { width: 14px; }
small { margin-left: 5px; color: var(--muted); font-size: 13px; font-weight: 500; }
select { border: 1px solid var(--line); border-radius: 10px; padding: 8px 5px; color: #2456a5; background: #f1f7ff; font-size: 14px; font-weight: 600; }
.practice { display: flex; justify-content: center; flex-wrap: wrap; gap: 14px; margin-top: 28px; }
.state { padding: 32px; text-align: center; }
@media (max-width: 680px) {
  .page-heading { margin-bottom: 14px; }
  .scene-list { gap: 10px; margin-bottom: 16px; flex-wrap: wrap; }
  .source-tabs { flex: 1 0 100%; }
  .scene-list .button { font-size: 14px; padding: 8px 12px; border-radius: 14px; }
  .talk { gap: 6px; padding: 12px; }
  .talk h2 { font-size: 15px; }
  .talk a { font-size: 13px; padding: 8px; }
  .practice .button { padding-inline: 13px; font-size: 15px; }
}
@media (max-width: 440px) {
  .talk { flex-wrap: wrap; }
  .talk div { width: 100%; }
  .talk a { padding: 6px 10px; }
}
</style>
