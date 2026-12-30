<script setup>
import { computed } from 'vue'
import { voiceLabel } from '@/utils/speech'
import SpeakButton from './SpeakButton.vue'

const props = defineProps({
  card: { type: Object, required: true },
  index: { type: Number, required: true },
  showSoundHint: { type: Boolean, default: true },
  faceUp: Boolean,
  suggested: Boolean,
  mismatch: { type: Boolean, default: false },
})
const emit = defineEmits(['flip'])
const w = computed(() => props.card.word)
const visible = computed(() => props.faceUp || props.card.open || props.card.matched)
const selectable = computed(() => !props.card.matched && (props.faceUp || !props.card.open))
const label = computed(() => {
  const prefix = props.suggested ? '选这张，' : ''
  if (!visible.value) return `${prefix}翻开第 ${props.index + 1} 张卡片`
  const text = props.card.type === 'meaning'
    ? `中文：${w.value.meaning}`
    : `${w.value.language === 'ja' ? '日语' : '英语'}：${w.value.word}`
  return prefix + text
})
const wordSize = computed(() => {
  const n = [...w.value.word].length
  if (props.card.type === 'meaning') {
    const m = [...w.value.meaning].length
    return m > 14 ? 'small' : m > 8 ? 'medium' : 'normal'
  }
  if (w.value.language === 'ja') return n > 9 ? 'small' : n > 5 ? 'medium' : 'normal'
  return n > 14 ? 'small' : n > 10 ? 'medium' : 'normal'
})
</script>

<template>
  <div
    class="memory-card"
    :class="{
      'phrase-memory': w.kind === 'phrase', 'face-up': faceUp, revealed: visible,
      selected: faceUp && card.open && !card.matched && !mismatch,
      matched: card.matched, suggested, mismatch, meaning: card.type === 'meaning',
    }"
  >
    <button
      type="button"
      class="flip-control"
      :aria-label="label"
      :aria-pressed="card.open"
      :aria-disabled="!selectable"
      @click="selectable && emit('flip', card.uid)"
    ></button>
    <div class="card-inner">
      <div v-if="!faceUp" class="card-face card-back" aria-hidden="true">
        <span class="back-corner">{{ String(index + 1).padStart(2, '0') }}</span>
        <svg class="back-symbol" viewBox="0 0 112 82" fill="none">
          <path fill="#c6f4ff" d="M11 41Q12 50 19 51Q12 52 11 61Q10 52 3 51Q10 50 11 41ZM96 9Q97 19 105 20Q97 21 96 31Q95 21 87 20Q95 19 96 9Z" />
          <circle cx="103" cy="37" r="2.5" fill="white" />
          <circle cx="20" cy="67" r="2" fill="white" />
          <g transform="rotate(-9 56 41)">
            <path
              d="M50 10Q56 0 62 10L71 26L89 29Q99 31 92 40L79 53L81 70Q82 80 72 76L56 68L40 76Q30 80 31 70L33 53L20 40Q13 31 23 29L41 26Z"
              fill="#ffa52f" stroke="#253c63" stroke-width="3.7" stroke-linejoin="round"
            />
            <path d="M51 12Q56 3 61 12L70 28L88 31Q94 32 88 38L76 49L78 64Q79 70 72 67L56 60L40 67Q33 70 34 64L36 49L24 38Q18 32 24 31L42 28Z" fill="#ffda52" />
            <path d="M27 34L43 31M47 26L54 13" stroke="#fff5ac" stroke-width="4.5" stroke-linecap="round" />
            <g fill="#253c63">
              <rect x="42" y="36" width="5.5" height="10" rx="2.75" />
              <rect x="64.5" y="36" width="5.5" height="10" rx="2.75" />
            </g>
            <path d="M51.5 47Q56 53 60.5 47" stroke="#253c63" stroke-width="3" stroke-linecap="round" />
            <path d="M39 48h4m26 0h4" stroke="#ff946a" stroke-width="4" stroke-linecap="round" />
          </g>
        </svg>
      </div>
      <div class="card-face card-front" :aria-hidden="!visible">
        <div class="card-heading">
          <svg v-if="card.matched" class="match-check" viewBox="0 0 20 20" role="img" aria-label="已配对">
            <circle cx="10" cy="10" r="10" fill="#158461" />
            <path d="m5.5 10 3 3 6-6" fill="none" stroke="white" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round" />
          </svg>
          <span v-if="card.type === 'meaning'" class="card-pos">{{ w.pos || '中文' }}</span>
          <template v-else>
            <span v-if="!card.matched" class="card-label">{{ voiceLabel(w) }}</span>
            <SpeakButton v-show="visible" class="card-speaker" :word="w" :active="visible" />
          </template>
        </div>
        <div class="card-content">
          <template v-if="card.type === 'word'">
            <strong class="card-word" :class="wordSize" :lang="w.language">{{ w.word }}</strong>
            <span v-if="w.reading && w.reading !== w.word" class="card-reading" :lang="w.language">
              {{ w.language === 'ja' ? w.reading : '/' + w.reading + '/' }}
            </span>
            <span v-if="showSoundHint && w.soundHint" class="sound-hint" lang="zh-CN">{{ w.soundHint }}</span>
          </template>
          <strong v-else class="card-meaning" :class="wordSize" lang="zh-CN">{{ w.meaning }}</strong>
        </div>
      </div>
    </div>
    <svg v-if="card.matched" class="reward" viewBox="0 0 90 38" aria-hidden="true">
      <path fill="#ffcf48" stroke="#bd6c20" stroke-width="1.5" d="M44 2Q46 15 56 16Q46 18 44 30Q42 18 32 16Q42 15 44 2Z" />
      <path d="m15 17 6 10m51-1 7-9" stroke="#ffad23" stroke-width="5" stroke-linecap="round" />
      <circle cx="28" cy="8" r="3" fill="#31c89c" />
      <circle cx="63" cy="12" r="3" fill="#ff8876" />
    </svg>
  </div>
</template>

<style scoped>
.memory-card {
  --radius: 18px;
  --speaker: 32px;
  container-type: inline-size;
  position: relative;
  min-width: 0;
  min-height: var(--card-height, 150px);
  display: grid;
  perspective: 900px;
  touch-action: manipulation;
}
/* The hidden face sizes the row before the first flip, even for long phrases. */
.card-inner {
  position: relative;
  min-width: 0;
  display: grid;
  transform-style: preserve-3d;
  -webkit-transform-style: preserve-3d;
  transition: transform .4s cubic-bezier(.2,.68,.3,1), translate .15s;
}
.revealed .card-inner { transform: rotateY(180deg); }
.card-face {
  --edge: var(--text);
  border: 2px solid var(--edge);
  border-radius: var(--radius);
  -webkit-backface-visibility: hidden;
  backface-visibility: hidden;
  box-shadow: var(--bevel), 0 3px var(--edge), 0 6px 8px #27578b2b;
}
.card-back {
  --bevel: inset 0 3px #92ccff, inset 0 -5px #204fac;
  position: absolute;
  inset: 0;
  background:
    linear-gradient(125deg, #ffffff10 24%, transparent 24.5% 73%, #ffffff0d 73.5% 79%, transparent 79.5%),
    radial-gradient(ellipse at 50% 18%, #6fbbff66, transparent 68%),
    linear-gradient(#539af6, #3978e9 58%, #2d63cf);
  color: white;
}
.card-back::before {
  content: "";
  position: absolute;
  inset: 6px 6px 9px;
  border: 1.5px solid #b7deffbf;
  border-radius: calc(var(--radius) - 7px);
}
.back-corner {
  position: absolute;
  top: 12px;
  left: 15px;
  font-size: 13px;
  font-weight: 850;
  font-variant-numeric: tabular-nums;
  line-height: 1.2;
  text-shadow: 0 1px #285aaf;
}
.back-symbol {
  position: absolute;
  inset: 0;
  margin: auto;
  width: min(76%, 132px);
  height: 58%;
  filter: drop-shadow(0 4px #104ba766);
  transition: transform .22s;
}
@media (hover: hover) {
  .memory-card:not(.revealed):hover .card-inner { translate: 0 -3px; }
  .memory-card:not(.revealed):hover .back-symbol { transform: rotate(9deg) scale(1.08); }
}
.memory-card:not(.revealed):active .card-inner { translate: 0 3px; }
.card-front {
  --bevel: inset 0 -4px #e1edff;
  transform: rotateY(180deg);
  background: #fff;
  min-width: 0;
  padding: 6px 9px 11px;
  display: flex;
  flex-direction: column;
  transition: background .18s;
}
.meaning .card-front { background: #fff9e3; --bevel: inset 0 -4px #ffe299; }
.matched .card-front {
  background: #effff5;
  --edge: #218266;
  --bevel: inset 0 -4px #b1edce;
}
.mismatch .card-front {
  background: #fff1ed;
  --edge: #c45047;
  --bevel: inset 0 -4px #ffd3ca;
}
.card-heading {
  display: flex;
  align-items: center;
  min-height: var(--speaker);
  gap: 5px;
  font-weight: 750;
  font-size: 12px;
  color: #3567ba;
}
.meaning .card-heading { min-height: 22px; color: #96611b; }
.matched .card-heading { color: #15765a; }
.match-check { width: 19px; flex: none; }
.card-speaker.speak-button {
  margin-left: auto;
  width: var(--speaker);
  height: var(--speaker);
  border: 1.5px solid #98bdf5;
  box-shadow: 0 2px #bad5ff;
  scroll-margin-top: 78px;
}
.card-speaker:not(.speaking, :hover) {
  background: #eaf4ff;
  color: #205ec3;
}
.card-speaker:active:not(:disabled) { transform: translateY(2px); box-shadow: none; }
.card-content {
  flex: auto;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: 3px;
  text-align: center;
  overflow-wrap: anywhere;
  padding: 3px 0 4px;
}
.meaning .card-content { padding-bottom: 20px; }
.card-word, .card-meaning {
  font-size: clamp(17px, 13cqi, 26px);
  line-height: 1.25;
  font-weight: 800;
  letter-spacing: -.015em;
  text-wrap: pretty;
}
.card-meaning { font-size: clamp(16px, 12cqi, 22px); font-weight: 700; }
.card-word.medium, .card-meaning.medium { font-size: clamp(15px, 10cqi, 21px); }
.card-word.small, .card-meaning.small { font-size: clamp(14px, 8cqi, 17px); }
.phrase-memory .card-word, .phrase-memory .card-meaning {
  font-size: clamp(16px, 9cqi, 19px);
  line-height: 1.4;
  letter-spacing: 0;
}
.phrase-memory .card-content { gap: 6px; }
.card-reading, .sound-hint { font-size: clamp(12px, 8cqi, 14px); line-height: 1.4; text-wrap: balance; }
.card-reading { color: var(--muted); }
.sound-hint { font-weight: 650; word-break: keep-all; }
.flip-control {
  position: absolute;
  inset: 0;
  width: 100%;
  height: 100%;
  padding: 0;
  border: 0;
  border-radius: var(--radius);
  background: transparent;
  z-index: 1;
  scroll-margin-top: 78px;
}
.flip-control[aria-disabled="true"] { pointer-events: none; }
.face-up .card-inner, .face-up .card-front { transform: none; transform-style: flat; }
.face-up .card-speaker { position: relative; z-index: 2; }
.selected .card-front {
  --edge: #1956c5;
  background: #dfedff;
  --bevel: inset 0 0 0 3px #75aaff;
}
.suggested .card-face {
  outline: 4px solid #ffac15;
  outline-offset: 1px;
}
.suggested { scroll-margin-block: 150px 18px; }
.suggested::after {
  content: "选这张";
  position: absolute;
  left: 50%;
  bottom: -9px;
  transform: translateX(-50%);
  white-space: nowrap;
  background: var(--gold);
  border: 2px solid var(--text);
  border-radius: 20px;
  padding: 0 7px;
  font-size: 12px;
  font-weight: 750;
  pointer-events: none;
}
.reward {
  position: absolute;
  inset: 0 0 auto;
  margin: auto;
  width: min(65%, 90px);
  pointer-events: none;
  opacity: 0;
}
@media (min-width: 761px) and (max-height: 840px) {
  .memory-card { --speaker: 30px; }
  .card-front { padding-block: 5px 8px; }
  .card-content { padding-bottom: 1px; gap: 2px; }
  .card-word { font-size: clamp(18px, 12cqi, 22px); }
  .card-reading, .sound-hint { font-size: 13px; line-height: 1.35; }
}
@media (max-width: 760px) {
  .memory-card { --radius: 14px; --speaker: 34px; }
  .card-back::before { inset: 4px 4px 7px; }
  .back-corner { top: 9px; left: 10px; font-size: 11px; }
  .card-front { padding: 5px 6px 8px; }
  .card-heading { font-size: 11px; }
}
@media (prefers-reduced-motion: no-preference) {
  .matched { animation: pop .35s .12s ease-out; }
  .matched .reward { animation: sparkle .6s .12s ease-out; }
  .mismatch { animation: shake .28s .16s ease-out; }
}
@keyframes pop {
  42% { transform: scale(1.04); }
}
@keyframes sparkle {
  from { transform: scale(.3); }
  30%, 55% { opacity: 1; }
  to { transform: translateY(-28px) scale(1.12); }
}
@keyframes shake {
  25%, 75% { transform: translateX(-3px); }
  50% { transform: translateX(3px); }
}
</style>
