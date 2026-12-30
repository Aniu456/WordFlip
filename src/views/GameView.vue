<script setup>
import { computed, onBeforeUnmount, ref, watch } from 'vue'
import { useRouter } from 'vue-router'
import MemoryCard from '@/components/MemoryCard.vue'
import { useGameStore } from '@/stores/game'
import { formatTime } from '@/utils/vocabulary'
import { speechError, stopSpeaking } from '@/utils/speech'

const game = useGameStore()
const router = useRouter()
let finishTimer = null
const starting = ref(false)
const error = ref('')

const message = computed(() => {
  if (game.status === 'finished') return '全部配对完成！'
  if (game.locked) return '这两张不匹配，记住它们的位置再试试。'
  if (game.flipped.length === 1) return '再翻开一张卡片，寻找对应的配对。'
  return game.moves === 0 ? '翻开任意两张卡片，每两张算作一步。' : game.mode?.kind === 'phrase' ? '继续寻找句子与中文意思的配对。' : '继续寻找单词与中文释义的配对。'
})

watch(
  () => game.status,
  (status) => {
    if (status === 'finished') {
      finishTimer = setTimeout(() => router.replace({ name: 'result' }), 850)
    }
  },
)

async function restart() {
  if (starting.value) return
  starting.value = true
  clearTimeout(finishTimer)
  stopSpeaking()
  error.value = ''
  try {
    await game.start()
  } catch {
    error.value = '重新开始失败，请返回首页重试。'
  } finally {
    starting.value = false
  }
}

onBeforeUnmount(() => {
  clearTimeout(finishTimer)
  stopSpeaking()
})
</script>

<template>
  <main v-if="game.mode && game.cards.length" class="container game-page">
    <div class="game-top">
      <RouterLink to="/" class="back-link">← 返回首页</RouterLink>
      <button type="button" class="text-button" :disabled="starting || game.status === 'finished'" @click="restart">↻ 重新开始</button>
    </div>

    <div class="game-heading">
      <div>
        <p class="game-kicker">{{ game.mode.language === 'ja' ? '日语' : '英语' }} · {{ game.mode.kind === 'phrase' ? '场景会话 · ' + game.mode.pairs + ' 对句子' : game.mode.pairs + ' 对单词' }}</p>
        <h1>{{ game.mode.title }}</h1>
      </div>
      <div class="best-mini">
        <span>最佳成绩</span>
        <strong v-if="game.currentBest">{{ game.currentBest.moves }} 步 · {{ formatTime(game.currentBest.seconds) }}</strong>
        <strong v-else>暂无记录</strong>
      </div>
    </div>

    <div class="stats">
      <div><span>翻牌步数</span><strong data-testid="moves">{{ game.moves }}</strong></div>
      <div><span>用时</span><strong data-testid="timer">{{ formatTime(game.seconds) }}</strong></div>
      <div><span>已配对</span><strong>{{ game.matchedCount }}<small> / {{ game.mode.pairs }}</small></strong></div>
    </div>
    <div class="progress" role="progressbar" aria-label="配对进度" :aria-valuenow="game.matchedCount" aria-valuemin="0" :aria-valuemax="game.mode.pairs">
      <div :style="{ width: (game.matchedCount / game.mode.pairs * 100) + '%' }"></div>
    </div>

    <p class="game-message" aria-live="polite">{{ message }}</p>
    <p v-if="error || speechError" class="error" role="alert">{{ error || speechError }}</p>

    <div class="board" :class="['pairs-' + game.mode.pairs, { 'phrase-board': game.mode.kind === 'phrase' }]">
      <MemoryCard
        v-for="(card, index) in game.cards"
        :key="card.uid"
        :card="card"
        :index="index"
        :mismatch="game.locked && game.flipped.includes(card.uid)"
        @flip="game.flip"
      />
    </div>
    <p class="game-footnote">点击正面单词卡片上的扬声器，可收听发音。</p>
  </main>
</template>

<style scoped>
.game-page { padding-top: 25px; max-width: 960px; }
.game-top { display: flex; justify-content: space-between; align-items: center; margin-bottom: 23px; }
.back-link { color: var(--muted); text-decoration: none; font-size: 14px; }
.back-link:hover { color: var(--accent); }
.game-heading { display: flex; justify-content: space-between; align-items: end; gap: 15px; margin-bottom: 22px; }
.game-kicker { color: var(--accent); font-size: 13px; font-weight: 600; margin-bottom: 7px; }
h1 { font-size: 32px; letter-spacing: -.02em; }
.best-mini { text-align: right; display: flex; flex-direction: column; gap: 5px; }
.best-mini span { color: var(--muted); font-size: 12px; }
.best-mini strong { font-size: 14px; font-weight: 600; }
.stats { display: grid; grid-template-columns: repeat(3, 1fr); background: white; border: 1px solid var(--line); border-radius: 15px; padding: 16px 0; }
.stats > div { display: flex; align-items: center; justify-content: center; gap: 15px; }
.stats > div + div { border-left: 1px solid var(--line); }
.stats span { color: var(--muted); font-size: 13px; }
.stats strong { font-size: 25px; font-variant-numeric: tabular-nums; font-weight: 650; }
.stats small { font-size: 15px; color: var(--muted); font-weight: 400; }
.progress { height: 4px; background: #e6e9df; border-radius: 10px; margin-top: 12px; overflow: hidden; }
.progress div { height: 100%; background: var(--accent); transition: width .3s; }
.game-message { text-align: center; color: var(--muted); font-size: 14px; margin: 22px 0 16px; }
.board { display: grid; grid-template-columns: repeat(4, minmax(0, 1fr)); gap: 13px; }
.game-footnote { text-align: center; color: var(--muted); font-size: 12px; margin-top: 20px; }
@media (min-width: 900px) {
  .pairs-12 { grid-template-columns: repeat(6, minmax(0, 1fr)); }
  .pairs-12 :deep(.card-word) { font-size: 21px; }
  .pairs-12 :deep(.card-word.medium) { font-size: 17px; }
  .pairs-12 :deep(.card-word.small) { font-size: 14px; }
  .pairs-12 :deep(.card-meaning) { font-size: 18px; }
  .pairs-12 :deep(.card-meaning.medium) { font-size: 16px; }
  .pairs-12 :deep(.card-meaning.small) { font-size: 14px; }
}
@media (max-width: 600px) {
  .game-page { padding-top: 17px; }
  .game-top { margin-bottom: 17px; }
  .game-heading { margin-bottom: 17px; }
  h1 { font-size: 25px; }
  .stats { padding: 12px 0; }
  .stats > div { flex-direction: column; gap: 4px; }
  .stats span { font-size: 11px; }
  .stats strong { font-size: 21px; }
  .game-message { margin: 16px 0 13px; font-size: 12px; }
  .board { grid-template-columns: repeat(3, minmax(0, 1fr)); gap: 8px; }
}
.game-page > .error { text-align: center; margin-bottom: 14px; }
.board.phrase-board { grid-template-columns: repeat(4, minmax(0, 1fr)); }
.board.phrase-board :deep(.card-word) { font-size: 19px; }
.board.phrase-board :deep(.card-meaning) { font-size: 18px; }
@media (min-width: 601px) and (max-width: 899px) {
  .board.phrase-board { grid-template-columns: repeat(3, minmax(0, 1fr)); }
}
@media (max-width: 600px) {
  .board.phrase-board { grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 9px; }
  .board.phrase-board :deep(.card-word) { font-size: 16px; }
  .board.phrase-board :deep(.card-meaning) { font-size: 16px; }
}
</style>
