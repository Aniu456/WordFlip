<script setup>
import { ref, onBeforeUnmount, nextTick } from 'vue'
import { useRouter } from 'vue-router'
import PronunciationList from '@/components/PronunciationList.vue'
import RecallQuiz from '@/components/RecallQuiz.vue'
import { useGameStore } from '@/stores/game'
import { useVocabularyStore } from '@/stores/vocabulary'
import { formatTime } from '@/utils/vocabulary'
import { stopSpeaking } from '@/utils/speech'

const game = useGameStore()
const vocab = useVocabularyStore()
const router = useRouter()
const starting = ref(false)
const error = ref('')
const title = ref(null)

async function advance(firstTry) {
  game.advanceReview(firstTry)
  if (game.status === 'finished') {
    await nextTick()
    title.value?.focus({ preventScroll: true })
    window.scrollTo(0, 0)
  }
}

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
  <RecallQuiz
    v-if="game.status === 'reviewing'"
    :key="game.reviewed"
    :word="game.reviewWords[game.reviewed]"
    :words="game.words"
    :number="game.reviewed + 1"
    :total="game.reviewWords.length"
    :show-sound-hint="vocab.hints.soundHint"
    @solved="advance"
  />
  <main v-else-if="game.mode && game.status === 'finished'" class="container result-page">
    <section class="panel summary">
      <h1 ref="title" tabindex="-1">{{ game.reviewed ? '练习完成！' : '全部配对！' }}</h1>
      <p>{{ game.mode.language === 'ja' ? '日语' : '英语' }} · {{ game.mode.title }} · {{ game.mode.faceUp ? '明牌模式' : '经典翻牌' }}</p>
      <div class="result-stats">
        <div><strong>{{ formatTime(game.seconds) }}</strong>配对用时</div>
        <div><strong>{{ game.moves }}</strong>步数</div>
        <div><strong>{{ game.words.length }}</strong>配对数</div>
      </div>
      <p v-if="game.reviewed" class="review-score">复习 {{ game.reviewed }} 题 · 首次答对 {{ game.firstTryCount }} 题</p>
      <p v-if="game.hinted.size" class="best">本局使用了配对提示，不计入最佳成绩</p>
      <p v-else-if="game.isNewRecord" class="new-record">✦ 新纪录！</p>
      <p v-else-if="game.currentBest" class="best">最佳成绩：{{ game.currentBest.moves }} 步 · {{ formatTime(game.currentBest.seconds) }}</p>
      <p v-if="error" class="error" role="alert">{{ error }}</p>
      <div class="actions">
        <button type="button" class="button primary" :disabled="starting" @click="again">再来一局</button>
        <RouterLink
          v-if="game.mode.kind === 'phrase'"
          :to="{ name: 'phrases', params: { language: game.mode.language, scene: game.mode.scene === 'all' ? game.words[0].category : game.mode.scene } }"
          class="button secondary"
        >点读卡片</RouterLink>
        <RouterLink to="/" class="button secondary">返回首页</RouterLink>
      </div>
    </section>

    <PronunciationList class="review" :words="game.words">
      <h2>本局复习 <small v-if="game.mode.kind === 'phrase'" class="muted">合成语音</small></h2>
    </PronunciationList>
  </main>
</template>

<style scoped>
.result-page { max-width: 898px; padding-top: 42px; }
.summary { text-align: center; padding: 0 clamp(12px, 3vw, 26px) 30px; margin-bottom: 24px; }
h1 {
  background: url('@/assets/ribbon.svg') center / contain no-repeat;
  width: min(100%, 320px);
  margin: -39px auto 0;
  display: grid;
  place-items: center;
  padding: 0 0 .65em .4em;
  aspect-ratio: 360 / 96;
  color: white;
  font-size: clamp(20px, 6vw, 26px);
  text-shadow: 0 3px #2054b3;
}
.result-stats { display: grid; grid-template-columns: repeat(3, 1fr); margin: 15px 0; padding: 12px 0; background: var(--soft); border-radius: 16px; }
.result-stats div { display: flex; flex-direction: column; font-size: 14px; color: var(--muted); }
.result-stats div + div { border-left: 2px solid var(--line); }
.result-stats strong { font-size: clamp(22px, 6vw, 30px); color: #275ebd; font-variant-numeric: tabular-nums; }
.new-record { color: #985509; font-weight: 750; }
.review-score { color: #137258; font-weight: 750; margin-bottom: 5px; }
.best { font-size: 14px; }
.actions { display: flex; flex-wrap: wrap; justify-content: center; gap: 12px; margin-top: 16px; }
.actions .button { min-width: 140px; }
@media (max-width: 560px) {
  .actions { gap: 7px; }
  .actions .button { flex: 1; font-size: 14px; padding-inline: 4px; min-width: max-content; }
}
</style>
