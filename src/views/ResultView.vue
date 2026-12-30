<script setup>
import { ref, onBeforeUnmount } from 'vue'
import { useRouter } from 'vue-router'
import SpeakButton from '@/components/SpeakButton.vue'
import { useGameStore } from '@/stores/game'
import { useVocabularyStore } from '@/stores/vocabulary'
import { formatTime } from '@/utils/vocabulary'
import { speechError, stopSpeaking } from '@/utils/speech'

const game = useGameStore()
const vocab = useVocabularyStore()
const router = useRouter()
const starting = ref(false)
const error = ref('')

async function again() {
  if (starting.value) return
  starting.value = true
  error.value = ''
  stopSpeaking()
  try {
    await game.start()
    await router.replace({ name: 'game' })
  } catch {
    error.value = '无法开始新游戏，请返回首页重试。'
  } finally {
    starting.value = false
  }
}
onBeforeUnmount(stopSpeaking)
</script>

<template>
  <main v-if="game.mode && game.status === 'finished'" class="container result-page">
    <section class="panel summary">
      <div class="trophy" aria-hidden="true">✓</div>
      <p class="kicker">{{ game.mode.language === 'ja' ? '日语' : '英语' }} · {{ game.mode.title }} · {{ game.mode.pairs }} 对</p>
      <h1>太棒了，全部配对成功！</h1>
      <p v-if="game.isNewRecord" class="new-record">✦ 刷新了当前模式的最佳成绩</p>
      <p v-else class="muted">每一轮练习，都会让记忆更牢固。</p>

      <div class="result-stats">
        <div><strong>{{ formatTime(game.seconds) }}</strong><span>完成用时</span></div>
        <div><strong>{{ game.moves }}</strong><span>翻牌步数</span></div>
        <div><strong>{{ game.words.length }}</strong><span>{{ game.mode.kind === 'phrase' ? '配对句子' : '配对单词' }}</span></div>
      </div>
      <p v-if="game.currentBest" class="best">
        最佳成绩：{{ game.currentBest.moves }} 步 · {{ formatTime(game.currentBest.seconds) }}
        <small>优先比较步数，步数相同时用时更短者优先。</small>
      </p>
      <p v-if="error" class="error" role="alert">{{ error }}</p>
      <div class="actions">
        <button type="button" class="button primary" :disabled="starting" @click="again">再来一局</button>
        <RouterLink
          v-if="game.mode.kind === 'phrase'"
          :to="{ name: 'phrases', params: { language: game.mode.language, scene: game.mode.scene === 'all' ? game.words[0].category : game.mode.scene } }"
          class="button secondary"
        >查看点读卡片</RouterLink>
        <RouterLink to="/" class="button secondary">返回</RouterLink>
      </div>
    </section>

    <section class="panel review">
      <div class="review-heading">
        <h2>{{ game.mode.kind === 'phrase' ? '本局句子复习' : '本局单词复习' }}</h2>
        <span>共 {{ game.words.length }} {{ game.mode.kind === 'phrase' ? '句' : '个单词' }}</span>
      </div>
      <p v-if="speechError" class="error" role="alert">{{ speechError }}</p>
      <ul>
        <li v-for="w in game.words" :key="w.id">
          <div class="review-word">
            <strong :lang="w.language === 'ja' ? 'ja' : 'en'">{{ w.word }}</strong>
            <span v-if="w.reading" :lang="w.language === 'ja' ? 'ja' : 'en'">
              {{ w.language === 'ja' ? w.reading : '/' + w.reading + '/' }}
              <span v-if="w.romaji && (w.kind !== 'phrase' || vocab.hints.romaji)" class="romaji" lang="ja-Latn">{{ w.romaji }}</span>
            </span>
            <span v-else-if="w.kind !== 'phrase'">暂无音标</span>
            <span v-if="w.kind === 'phrase' && vocab.hints.soundHint">谐音：{{ w.soundHint }}</span>
          </div>
          <p>{{ w.pos ? w.pos + ' ' : '' }}{{ w.meaning }}</p>
          <SpeakButton :word="w" />
        </li>
      </ul>
    </section>
  </main>
</template>

<style scoped>
.result-page { max-width: 860px; padding-top: 35px; }
.summary { text-align: center; padding: 36px 28px 30px; }
.trophy { margin: 0 auto 18px; width: 62px; height: 62px; display: grid; place-items: center; border-radius: 50%; background: var(--soft); color: var(--accent); font-size: 30px; }
.kicker { color: var(--accent); font-size: 13px; font-weight: 600; margin-bottom: 10px; }
h1 { font-size: 32px; margin-bottom: 12px; letter-spacing: -.02em; }
.summary > p { font-size: 14px; }
.summary > .new-record { color: #a57429; font-weight: 600; }
.result-stats { display: grid; grid-template-columns: repeat(3, 1fr); margin: 28px 0 20px; padding: 20px 0; background: #f8f8f2; border-radius: 14px; }
.result-stats div { display: flex; flex-direction: column; gap: 6px; }
.result-stats div + div { border-left: 1px solid var(--line); }
.result-stats strong { font-size: 32px; color: var(--accent); font-variant-numeric: tabular-nums; }
.result-stats span { font-size: 13px; color: var(--muted); }
.best { font-size: 13px; font-weight: 600; }
.best small { display: block; margin-top: 6px; color: var(--muted); font-weight: 400; font-size: 12px; }
.actions { display: flex; justify-content: center; gap: 12px; margin-top: 25px; }
.actions .button { min-width: 140px; }
.review { margin-top: 20px; padding: 26px 28px; }
.review-heading { display: flex; align-items: center; justify-content: space-between; margin-bottom: 12px; }
h2 { font-size: 20px; }
.review-heading span { color: var(--muted); font-size: 13px; }
ul { list-style: none; padding: 0; margin: 0; }
li { display: grid; grid-template-columns: 1fr 1fr auto; align-items: center; gap: 18px; padding: 17px 0; border-bottom: 1px solid var(--line); }
li:last-child { border-bottom: 0; padding-bottom: 0; }
.review-word { display: flex; flex-direction: column; gap: 5px; min-width: 0; overflow-wrap: anywhere; }
.review-word strong { font-size: 19px; font-weight: 600; }
.review-word > span { font-size: 13px; color: var(--muted); }
.romaji { margin-left: 7px; }
li p { font-size: 15px; line-height: 1.5; }
@media (max-width: 600px) {
  .result-page { padding-top: 18px; }
  .summary { padding: 27px 16px; }
  h1 { font-size: 24px; }
  .result-stats strong { font-size: 26px; }
  .review { padding: 20px 16px; }
  li { grid-template-columns: 1fr 1fr auto; gap: 10px; }
  li p { font-size: 13px; }
  .review-word strong { font-size: 17px; }
  .romaji { display: block; margin-left: 0; margin-top: 3px; }
  .actions .button { flex: 1; min-width: 0; padding-left: 10px; padding-right: 10px; }
}
.actions { flex-wrap: wrap; }
.review-word > span { overflow-wrap: anywhere; }
</style>
