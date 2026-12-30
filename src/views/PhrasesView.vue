<script setup>
import { computed, onBeforeUnmount, ref, watch } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import PronunciationList from '@/components/PronunciationList.vue'
import ModeSwitch from '@/components/ModeSwitch.vue'
import { useVocabularyStore } from '@/stores/vocabulary'
import { useGameStore } from '@/stores/game'
import { stopSpeaking } from '@/utils/speech'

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
    ? vocab.bookWords(language.value, currentScene.value.id).sort((a, b) => a.order - b.order)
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
      <h1>场景会话</h1>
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
    <template v-else>
      <nav class="scene-list" aria-label="选择场景">
        <button
          v-for="scene in scenes"
          :key="scene.id"
          type="button"
          class="button"
          :class="currentScene?.id === scene.id ? 'primary' : 'secondary'"
          :aria-pressed="currentScene?.id === scene.id"
          @click="selectScene(scene)"
        >{{ scene.title }}</button>
      </nav>

      <template v-if="currentScene">
        <PronunciationList :words="phrases" aria-labelledby="scene-title">
          <h2><span id="scene-title">{{ currentScene.title }}</span> <small>{{ phrases.length }} 句 · 合成语音</small></h2>
        </PronunciationList>
        <p v-if="error" class="error" role="alert">{{ error }}</p>
        <div class="practice">
          <ModeSwitch :disabled="starting" />
          <button type="button" class="button primary" :disabled="starting" @click="play">配对＋听音拼句</button>
          <RouterLink to="/" class="button secondary">返回首页</RouterLink>
        </div>
      </template>
    </template>
  </main>
</template>

<style scoped>
.phrases-page { max-width: 898px; padding-top: 12px; }
.page-heading { display: flex; justify-content: space-between; align-items: center; margin-bottom: 18px; }
h1 { font-size: clamp(24px, 4.6vw, 32px); text-shadow: 0 2px white; }
.language-tabs { border: 2px solid var(--text); background: white; box-shadow: 0 2px var(--text); }
.language-tabs button { min-width: 60px; }
.scene-list { display: grid; grid-template-columns: repeat(6, minmax(0, 1fr)); gap: 10px; margin-bottom: 22px; }
.scene-list .button { padding: 10px 2px; font-size: 15px; }
small { margin-left: 5px; color: var(--muted); font-size: 13px; font-weight: 500; }
.practice { display: flex; justify-content: center; flex-wrap: wrap; gap: 14px; margin-top: 28px; }
.state { padding: 32px; text-align: center; }
@media (max-width: 680px) {
  .page-heading { margin-bottom: 14px; }
  .scene-list { grid-template-columns: repeat(3, minmax(0, 1fr)); gap: 10px 7px; margin-bottom: 16px; }
  .scene-list .button { font-size: 14px; padding-block: 8px; border-radius: 14px; }
  .practice .button { padding-inline: 13px; font-size: 15px; }
}
</style>
