<script setup>
import { computed, nextTick, onBeforeUnmount, ref, watch } from 'vue'
import { useRouter } from 'vue-router'
import MemoryCard from '@/components/MemoryCard.vue'
import { useGameStore } from '@/stores/game'
import { useVocabularyStore } from '@/stores/vocabulary'
import { formatTime } from '@/utils/vocabulary'
import { loadRecordingIndex, speak, speakingId, stopSpeaking } from '@/utils/speech'
import SpeechNotice from '@/components/SpeechNotice.vue'

const game = useGameStore()
const vocab = useVocabularyStore()
const router = useRouter()
let finishTimer = null
const readyToFinish = ref(false)
const starting = ref(false)
const error = ref('')
const round = ref(0)
const lastMatchedMove = ref(0)
const board = ref(null)
const selected = computed(() => game.selectedCard?.word)
const boardDone = computed(() => game.status === 'reviewing' || game.status === 'finished')

if (game.mode?.kind === 'word') loadRecordingIndex()

watch(() => game.matchedCount, () => {
  lastMatchedMove.value = game.moves
})

const message = computed(() => {
  if (boardDone.value) return '全部配对！'
  if (game.locked) return '再试一次'
  if (game.mode.faceUp && game.selectedCard) return game.selectedCard.type === 'word' ? '找中文' : '找原文'
  if (game.flipped.length) return '再翻一张'
  if (game.moves && game.moves === lastMatchedMove.value) return '配对成功！'
  return game.mode.faceUp ? '明牌配对' : '翻牌配对'
})

function choose(card) {
  if (game.locked || game.status !== 'playing') return
  game.flip(card.uid)
  if (game.mode.faceUp && card.type === 'word' && card.open) speak(card.word)
}

async function help() {
  game.toggleHint()
  if (!game.hintVisible) return
  speak(selected.value)
  await nextTick()
  const target = board.value?.querySelector('.suggested')
  target?.querySelector('.flip-control')?.focus({ preventScroll: true })
  target?.scrollIntoView({ block: 'nearest' })
}

function showResult() {
  clearTimeout(finishTimer)
  if (boardDone.value) router.replace({ name: 'result' })
}

watch(boardDone, (done) => {
  if (!done) return
  // 留出最后一张牌的朗读时间，同时避免音频加载失败卡住结算。
  finishTimer = setTimeout(() => {
    readyToFinish.value = true
    finishTimer = setTimeout(showResult, 4000)
  }, 850)
})
watch([readyToFinish, speakingId], ([ready, speaking]) => {
  if (ready && !speaking) showResult()
})

async function restart() {
  if (starting.value) return
  starting.value = true
  clearTimeout(finishTimer)
  stopSpeaking()
  error.value = ''
  try {
    await game.start()
    // Reused cards would otherwise flip closed in their new locations.
    round.value++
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
  <main
    v-if="game.mode && game.cards.length"
    class="container game-page"
    :class="{ wide: game.mode.pairs >= 10 || game.mode.kind === 'phrase' }"
  >
    <div class="game-heading">
      <RouterLink to="/" class="game-button back-link" aria-label="返回首页" title="返回首页">
        <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M20 12H4m7-7-7 7 7 7" /></svg>
      </RouterLink>
      <h1>
        <span v-if="game.mode.scene?.startsWith('ted-')">TED 主题练习</span>
        <span v-else>{{ game.mode.language === 'ja' ? '日语' : '英语' }}{{ game.mode.kind === 'phrase' ? '会话' : '单词' }}</span>
        {{ game.mode.title }}
      </h1>
    </div>
    <p v-if="game.currentBest" class="best-mini">
      <svg viewBox="0 0 24 24" aria-hidden="true">
        <path d="M6 6H2v2q0 5 6 5M18 6h4v2q0 5-6 5M12 16v5m-4 0h8" />
        <path d="M6 3h12v6a6 7 0 0 1-12 0Z" fill="#ffcf48" />
      </svg>
      最佳 {{ game.currentBest.moves }} 步 · {{ formatTime(game.currentBest.seconds) }}
    </p>
    <label class="hint-toggle"><input type="checkbox" v-model="vocab.hints.soundHint" />中文谐音</label>
    <button
      type="button"
      class="game-button restart"
      aria-label="重新开始"
      title="重新开始"
      :disabled="starting || boardDone"
      @click="restart"
    >
      <svg viewBox="0 0 24 24" aria-hidden="true">
        <path d="M4 4v6h6M4 10a8.4 8.4 0 1 1 .6 5.5" />
      </svg>
      <span>重开</span>
    </button>

    <div class="panel stats">
      <div class="stat" role="group" aria-label="翻牌步数">
        <svg viewBox="0 0 32 32" aria-hidden="true">
          <rect x="4" y="5" width="16" height="22" rx="3" fill="#a4dcff" transform="rotate(-14 12 16)" />
          <g transform="rotate(11 20 16)">
            <rect x="11" y="5" width="17" height="23" rx="3.5" fill="#568fff" />
            <path d="M19.5 10q1 5.5 5.5 6.5-4.5 1-5.5 6.5-1-5.5-5.5-6.5 4.5-1 5.5-6.5" stroke="none" fill="white" />
          </g>
        </svg>
        <strong data-testid="moves">{{ game.moves }}</strong><span>步</span>
      </div>
      <div class="stat" role="group" aria-label="用时">
        <svg viewBox="0 0 32 32" aria-hidden="true">
          <path d="M13 2h6m-3 0v5m8 2 2.5-3" stroke-width="3" />
          <circle cx="16" cy="18" r="11.5" fill="#ffcf48" />
          <circle cx="16" cy="18" r="8.2" fill="#fff" stroke="none" />
          <path d="M16 12.5V18l4 2" />
        </svg>
        <strong data-testid="timer">{{ formatTime(game.seconds) }}</strong>
      </div>
      <div class="pair-meter">
        <div class="meter-heading">
          <p class="game-message" aria-live="polite" :class="{ miss: game.locked }">{{ message }}</p>
          <strong>{{ game.matchedCount }} / {{ game.mode.pairs }} 对</strong>
        </div>
        <div class="progress" role="progressbar" aria-label="配对进度" :aria-valuenow="game.matchedCount" aria-valuemin="0" :aria-valuemax="game.mode.pairs">
          <div :style="{ width: (game.matchedCount / game.mode.pairs * 100) + '%' }"></div>
        </div>
      </div>
      <div class="coach">
        <div class="clue" aria-live="polite">
          <template v-if="game.hintVisible && selected">
            <strong :lang="selected.language">{{ selected.word }}</strong>
            <span> → {{ selected.meaning }}</span>
          </template>
          <template v-else-if="selected">
            <strong>{{ game.selectedCard.type === 'word' ? selected.word : selected.meaning }}</strong>
          </template>
          <template v-else-if="boardDone">{{ game.status === 'reviewing' ? '配对完成，接下来试试自己答！' : '配对完成！' }}</template>
          <template v-else-if="game.mode.kind === 'phrase'">{{ game.mode.faceUp ? '点外语听发音，配对后练拼句' : '先翻牌配对，再听音拼句' }}</template>
          <template v-else-if="game.mode.faceUp">点外语牌听发音，再找中文</template>
          <template v-else>翻开一张牌，可以查看提示</template>
        </div>
        <button
          type="button"
          class="game-button help"
          title="查看本对的原文和中文，使用后本局不计入最佳成绩"
          :disabled="!selected || game.locked"
          :aria-pressed="game.hintVisible"
          @click="help"
        >
          <svg viewBox="0 0 24 24" aria-hidden="true">
            <path d="M9 17c0-3-4-3-4-9a7 7 0 0 1 14 0c0 6-4 6-4 9Z" fill="#ffda57" />
            <path d="M10 20h4m-3 3h2M10 9l2 2 2-2m-2 2v5" />
          </svg>
          {{ game.hintVisible ? '收起提示' : '不认识' }}
        </button>
      </div>
    </div>

    <p v-if="error" class="error" role="alert">{{ error }}</p>
    <SpeechNotice v-else />

    <div ref="board" :key="round" class="board" :class="['pairs-' + game.mode.pairs, { 'phrase-board': game.mode.kind === 'phrase' }]">
      <MemoryCard
        v-for="(card, index) in game.cards"
        :key="card.uid"
        :card="card"
        :index="index"
        :face-up="game.mode.faceUp"
        :suggested="game.hintVisible && !game.locked && card.pairId === selected?.id && !card.open"
        :show-sound-hint="vocab.hints.soundHint"
        :mismatch="game.locked && game.flipped.includes(card.uid)"
        @flip="choose(card)"
      />
    </div>
  </main>
</template>

<style scoped>
.game-page {
  --gap: clamp(10px, 1.7svh, 16px);
  display: grid;
  grid-template-columns: minmax(0, 1fr) auto auto auto;
  gap: var(--gap) clamp(10px, 2vw, 24px);
  align-items: center;
  max-width: 980px;
  padding-block: var(--gap);
  font-variant-numeric: tabular-nums;
}
.game-page.wide { max-width: 1160px; }
.game-page svg {
  fill: none;
  stroke: currentColor;
  stroke-width: 2;
  stroke-linecap: round;
  stroke-linejoin: round;
  flex: none;
}
.game-heading, h1, .best-mini, .game-button, .stat, .meter-heading {
  display: flex;
  align-items: center;
}
.game-heading { gap: 12px; }
h1 { gap: 10px; font-size: clamp(18px, 2.2vw, 24px); line-height: 1.25; font-weight: 850; }
h1 span, .best-mini, .hint-toggle { font-size: 13px; font-weight: 700; white-space: nowrap; }
h1 span { padding: 4px 8px; border-radius: 9px; background: #ffffffa6; }
.best-mini { gap: 6px; justify-self: center; }
.best-mini svg { width: 20px; }
.hint-toggle { grid-column: -3; }
.game-button {
  flex: none;
  justify-content: center;
  gap: 5px;
  min-width: 40px;
  height: 38px;
  background: white;
  border: 2px solid var(--text);
  color: var(--text);
  border-radius: 13px;
  box-shadow: inset 0 -3px #deedff, 0 2px var(--text);
  transition: transform .15s, box-shadow .15s;
}
.game-button svg { width: 21px; stroke-width: 2.6; }
.restart {
  padding-inline: 13px;
  background: var(--gold);
  box-shadow: inset 0 -3px #ffab33, inset 0 2px #ffe891, 0 2px var(--text);
  font-size: 14px;
  font-weight: 800;
}
.restart:disabled { opacity: .6; }
@media (hover: hover) {
  .game-button:hover:not(:disabled) { transform: translateY(-2px); }
}
.game-button:active:not(:disabled) { transform: translateY(2px); box-shadow: inset 0 2px #253c6326; }
.stats, .error, .board { grid-column: 1 / -1; }
.stats {
  position: sticky;
  z-index: 3;
  top: 5px;
  display: grid;
  grid-template-columns: 1fr 1fr 2.3fr;
  align-items: center;
  padding: 9px 0;
  border: 2px solid var(--text);
  border-radius: 18px;
  box-shadow: inset 0 -3px #e1edff, 0 3px #253c63, 0 6px 10px #3255791f;
}
.stat {
  justify-content: center;
  gap: 6px;
  font-size: 14px;
  font-weight: 700;
}
.stat + .stat, .pair-meter { border-left: 2px solid var(--line); }
.stat svg { width: 30px; }
.stat strong { font-size: 24px; font-weight: 850; line-height: 1.3; }
.pair-meter { padding-inline: clamp(16px, 3vw, 32px); }
.meter-heading { justify-content: space-between; gap: 4px; font-size: 14px; line-height: 1.3; }
.game-message { color: #2861c6; font-weight: 750; }
.game-message.miss { color: #c14537; }
.progress {
  height: 12px;
  margin-top: 4px;
  border: 1.5px solid var(--text);
  background: #e3efff;
  border-radius: 20px;
  overflow: hidden;
  box-shadow: inset 0 2px #bad4f5;
}
.progress div {
  height: 100%;
  background: repeating-linear-gradient(-50deg, #fff4 0 6px, transparent 6px 12px), var(--gold);
  box-shadow: inset 0 -2px #f6a528;
  border-radius: inherit;
  transition: width .35s ease-out;
}
.coach {
  display: flex;
  grid-column: 1 / -1;
  align-items: center;
  gap: 10px;
  padding: 7px 14px 0;
  margin-top: 7px;
  border-top: 1px solid var(--line);
  font-size: 14px;
  color: var(--muted);
}
.clue { flex: 1; overflow-wrap: anywhere; }
.clue strong { color: #215abe; }
.clue span { color: var(--text); font-weight: 700; }
.help.game-button { background: #fff7db; font-size: 13px; font-weight: 750; height: 32px; padding: 0 10px; box-shadow: 0 2px var(--text); }
.help.game-button:disabled { opacity: .55; }
.help.game-button svg { width: 16px; }
.help.game-button[aria-pressed="true"] { background: var(--gold); }
.board :deep(.flip-control), .board :deep(.card-speaker) { scroll-margin-top: 150px; }
.game-page > .error { margin: 0; text-align: center; }
.board {
  --cols: 4;
  --card-height: clamp(116px, 19.5svh - 25px, 172px);
  display: grid;
  grid-template-columns: repeat(var(--cols), minmax(0, 1fr));
  gap: calc(var(--gap) + 3px) var(--gap);
  padding-top: 3px;
}
.pairs-6 { --card-height: clamp(142px, 27svh - 38px, 204px); }
.phrase-board { --card-height: clamp(172px, 23svh, 208px); }
@media (min-width: 960px) {
  .pairs-10 { --cols: 5; }
  .pairs-12:not(.phrase-board) { --cols: 6; }
}
@media (min-width: 1100px) {
  .pairs-12.phrase-board { --cols: 6; }
}
@media (min-width: 761px) and (max-height: 840px) {
  .game-page { --gap: 10px; }
  .stats { padding-block: 7px; }
}
@media (max-width: 760px) {
  .game-page { --gap: 10px; column-gap: 8px; }
  .best-mini { grid-column: 1 / -1; order: 1; margin-top: 6px; }
  .game-heading { gap: 8px; }
  .stats { grid-template-columns: 1fr 1.2fr 2fr; padding-block: 8px; border-radius: 15px; }
  .stat { gap: 4px; }
  .stat svg { width: 24px; }
  .stat strong { font-size: 20px; }
  .pair-meter { padding-inline: 12px; }
  .meter-heading { font-size: 12px; }
  .progress { height: 10px; }
  .phrase-board { --cols: 3; }
  .phrase-board.pairs-8 > :last-child { grid-column: 2; }
}
@media (max-width: 540px) {
  .coach { padding-inline: 9px; font-size: 13px; gap: 6px; }
  .help.game-button { padding-inline: 6px; }
  h1 { flex-direction: column; align-items: start; gap: 1px; font-size: 16px; }
  h1 span { padding: 0; font-size: 11px; background: none; }
  .hint-toggle { font-size: 12px; }
  .game-button { min-width: 36px; height: 36px; border-radius: 12px; padding: 0; }
  .restart span { display: none; }
  .board { --cols: 3; gap: 12px 8px; }
  .board:not(.phrase-board) { --card-height: clamp(128px, 16svh, 154px); }
  .pairs-8 > :last-child { grid-column: 2; }
  .phrase-board { --cols: 2; }
  .stat { gap: 3px; font-size: 12px; }
  .stat strong { font-size: 17px; }
  .stat svg { width: 21px; }
  .pair-meter { padding-inline: 8px; }
}
@media (max-width: 359px) {
  .board { --cols: 2; }
  .stat span { display: none; }
  .stat strong { font-size: 15px; }
  .stat svg { width: 18px; }
  .meter-heading { font-size: 11px; }
}
@media (max-height: 480px) {
  .stats { position: static; }
}
</style>
