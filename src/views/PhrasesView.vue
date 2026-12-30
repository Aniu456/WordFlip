<script setup>
import { computed, onBeforeUnmount, watch } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import SpeakButton from '@/components/SpeakButton.vue'
import { useVocabularyStore } from '@/stores/vocabulary'
import { useGameStore } from '@/stores/game'
import { speak, speechError, speechSupported, stopSpeaking } from '@/utils/speech'
import { ref } from 'vue'

const route = useRoute()
const router = useRouter()
const vocab = useVocabularyStore()
const game = useGameStore()
const starting = ref(false)
const error = ref('')

const language = computed(() =>
  route.params.language === 'ja' || route.params.language === 'en'
    ? route.params.language
    : vocab.language,
)
const data = computed(() => vocab.data[language.value + '-phrases'])
const scenes = computed(() => (data.value?.books || []).filter((b) => b.scene !== 'all'))
const currentScene = computed(() =>
  scenes.value.find((s) => s.scene === route.params.scene) || scenes.value[0] || null,
)
const phrases = computed(() =>
  currentScene.value
    ? data.value.words
        .filter((p) => 'scene-' + p.category === currentScene.value.id)
        .slice()
        .sort((a, b) => a.order - b.order)
    : [],
)
const loadError = computed(() => vocab.errors[language.value + '-phrases'])

function load() {
  vocab.load(language.value, 'phrases').catch(() => {})
}

watch(
  [language, () => route.params.scene],
  () => {
    stopSpeaking()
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
  const scene = preferred === 'scene-all' ? 'restaurant' : preferred.replace(/^scene-/, '')
  router.push({ name: 'phrases', params: { language: lang, scene } })
}
function selectScene(scene) {
  router.push({ name: 'phrases', params: { language: language.value, scene: scene.scene } })
}

async function play() {
  if (!currentScene.value || starting.value) return
  starting.value = true
  error.value = ''
  try {
    vocab.language = language.value
    vocab.sources[language.value] = 'phrases'
    vocab.phraseSelections[language.value] = currentScene.value.id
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
  <main class="container phrases-page">
    <div class="page-heading">
      <div>
        <p class="kicker">按真实对话的顺序学习</p>
        <h1>场景会话 · 点读卡片</h1>
        <p class="muted">点击任意卡片或扬声器，即可收听原句发音。</p>
      </div>
      <div class="language-tabs" role="group" aria-label="选择语言">
        <button type="button" :class="{ active: language === 'en' }" :aria-pressed="language === 'en'" @click="selectLanguage('en')">英语</button>
        <button type="button" :class="{ active: language === 'ja' }" :aria-pressed="language === 'ja'" @click="selectLanguage('ja')">日语</button>
      </div>
    </div>

    <div v-if="loadError" class="panel state" role="alert">
      <p class="error">{{ loadError }}</p>
      <button type="button" class="text-button" @click="load">重试</button>
    </div>
    <div v-else-if="!data" class="panel state muted" role="status">正在加载场景会话…</div>
    <template v-else>
      <nav class="scene-list" aria-label="选择场景">
        <button
          v-for="scene in scenes"
          :key="scene.id"
          type="button"
          :class="{ active: currentScene?.id === scene.id }"
          :aria-pressed="currentScene?.id === scene.id"
          @click="selectScene(scene)"
        >{{ scene.title }}</button>
      </nav>

      <section v-if="currentScene" aria-labelledby="scene-title">
        <div class="lesson-bar">
          <div>
            <h2 id="scene-title">{{ currentScene.title }}</h2>
            <p class="muted">{{ currentScene.description }} · {{ phrases.length }} 句</p>
          </div>
          <div class="toggles">
            <label><input v-model="vocab.hints.soundHint" type="checkbox" /> 显示谐音</label>
            <label v-if="language === 'ja'"><input v-model="vocab.hints.romaji" type="checkbox" /> 显示罗马音</label>
          </div>
        </div>

        <p class="hint-note">谐音仅为近似读音提示，请以语音朗读为准。</p>
        <p v-if="speechError || !speechSupported" class="error" role="alert">
          {{ speechError || '当前浏览器不支持语音朗读。' }}
        </p>

        <ol class="phrase-list">
          <li v-for="phrase in phrases" :key="phrase.id" class="phrase-card" @click="speak(phrase)">
            <div class="phrase-meta">
              <span class="number">{{ String(phrase.order).padStart(2, '0') }}</span>
              <span class="speaker-role" :class="{ visitor: ['你', '顾客'].includes(phrase.speaker) }">{{ phrase.speaker }}</span>
              <SpeakButton class="phrase-speaker" :word="phrase" />
            </div>
            <button type="button" class="original" :lang="language === 'ja' ? 'ja' : 'en'" :aria-label="'朗读：' + phrase.text">
              {{ phrase.word }}
            </button>
            <p v-if="language === 'ja' && phrase.reading !== phrase.word" class="kana" lang="ja">{{ phrase.reading }}</p>
            <p v-if="language === 'ja' && vocab.hints.romaji" class="romaji" lang="ja-Latn">{{ phrase.romaji }}</p>
            <p class="translation">{{ phrase.meaning }}</p>
            <p v-if="vocab.hints.soundHint" class="sound-hint"><span>谐音</span>{{ phrase.soundHint }}</p>
          </li>
        </ol>

        <p v-if="error" class="error" role="alert">{{ error }}</p>
        <div class="practice">
          <button type="button" class="button primary" :disabled="starting" @click="play">用本场景玩翻牌 →</button>
          <RouterLink to="/" class="button secondary">返回首页</RouterLink>
        </div>
      </section>
    </template>
  </main>
</template>

<style scoped>
.phrases-page { padding-top: 32px; }
.page-heading { display: flex; justify-content: space-between; align-items: end; gap: 20px; margin-bottom: 25px; }
.kicker { color: var(--accent); font-size: 13px; font-weight: 600; margin-bottom: 8px; }
h1 { font-size: 32px; letter-spacing: -.02em; margin-bottom: 10px; }
.page-heading .muted { font-size: 14px; }
.language-tabs { display: flex; padding: 4px; background: #eaece2; border-radius: 12px; flex: none; }
.language-tabs button { border: 0; border-radius: 9px; padding: 8px 19px; background: transparent; font-size: 14px; }
.language-tabs button.active { background: white; color: var(--accent); font-weight: 650; box-shadow: 0 1px 4px rgba(0,0,0,.08); }
.scene-list { display: flex; flex-wrap: wrap; gap: 9px; margin-bottom: 28px; }
.scene-list button { padding: 9px 17px; border: 1px solid var(--line); border-radius: 30px; background: white; font-size: 14px; }
.scene-list button:hover { border-color: var(--accent); }
.scene-list button.active { background: var(--accent); border-color: var(--accent); color: white; }
.lesson-bar { display: flex; justify-content: space-between; align-items: center; gap: 15px; }
h2 { font-size: 22px; margin-bottom: 5px; }
.lesson-bar .muted { font-size: 13px; }
.toggles { display: flex; flex-wrap: wrap; gap: 16px; }
.toggles label { display: inline-flex; align-items: center; gap: 6px; font-size: 13px; cursor: pointer; }
input { accent-color: var(--accent); width: 16px; height: 16px; margin: 0; }
.hint-note { margin: 12px 0 16px; color: var(--muted); font-size: 12px; }
.phrases-page .error { margin-bottom: 14px; }
.phrase-list { list-style: none; padding: 0; margin: 0; display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 14px; }
.phrase-card { padding: 18px 20px; background: white; border: 1px solid var(--line); border-radius: 16px; cursor: pointer; transition: border-color .15s, box-shadow .15s; overflow-wrap: anywhere; }
.phrase-card:hover { border-color: #9bb9a4; box-shadow: 0 5px 18px rgba(39,57,47,.07); }
.phrase-meta { display: flex; align-items: center; gap: 10px; margin-bottom: 12px; }
.number { font-family: Georgia, serif; font-size: 21px; color: var(--accent); }
.speaker-role { font-size: 12px; padding: 2px 9px; border-radius: 20px; background: #f7efdf; color: #90692f; }
.speaker-role.visitor { background: var(--soft); color: var(--accent); }
.phrase-speaker { margin-left: auto; }
.original { display: block; width: 100%; text-align: left; border: 0; border-radius: 4px; padding: 0; background: none; font-size: 22px; font-weight: 650; line-height: 1.45; }
.kana { margin-top: 6px; font-size: 14px; color: #52675a; }
.romaji { margin-top: 3px; font-size: 13px; color: var(--muted); }
.translation { margin-top: 13px; padding-top: 12px; border-top: 1px solid #eef0e9; font-size: 16px; font-weight: 550; }
.sound-hint { margin-top: 10px; font-size: 13px; color: #82673e; line-height: 1.6; }
.sound-hint span { display: inline-block; font-size: 11px; border: 1px solid #e9dcc3; border-radius: 4px; padding: 0 5px; margin-right: 7px; }
.practice { display: flex; justify-content: center; flex-wrap: wrap; gap: 12px; margin-top: 28px; }
.state { padding: 32px; text-align: center; }
@media (max-width: 700px) {
  .phrases-page { padding-top: 22px; }
  .page-heading { flex-direction: column; align-items: stretch; gap: 15px; }
  h1 { font-size: 25px; }
  .language-tabs { align-self: flex-start; }
  .scene-list { gap: 7px; margin-bottom: 23px; }
  .scene-list button { padding: 7px 13px; font-size: 13px; }
  .lesson-bar { align-items: flex-start; flex-direction: column; gap: 10px; }
  .phrase-list { grid-template-columns: minmax(0, 1fr); gap: 11px; }
  .phrase-card { padding: 15px 16px; }
  .original { font-size: 20px; }
}
</style>
