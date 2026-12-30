<script setup>
import { computed } from 'vue'
import SpeakButton from './SpeakButton.vue'

const props = defineProps({
  card: { type: Object, required: true },
  index: { type: Number, required: true },
  mismatch: { type: Boolean, default: false },
})
const emit = defineEmits(['flip'])
const w = computed(() => props.card.word)
const visible = computed(() => props.card.open || props.card.matched)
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
    :class="{ 'phrase-memory': w.kind === 'phrase', revealed: visible, matched: card.matched, mismatch, meaning: card.type === 'meaning' }"
  >
    <div class="card-inner">
      <div class="card-face card-back" :aria-hidden="visible">
        <span class="back-corner">{{ String(index + 1).padStart(2, '0') }}</span>
        <span class="back-symbol">{{ w.language === 'ja' ? 'あ' : 'A' }}</span>
      </div>
      <div class="card-face card-front" :aria-hidden="!visible">
        <span class="card-label">
          {{ card.type === 'meaning' ? '中文释义' : w.language === 'ja' ? '日本語' : 'English' }}
        </span>
        <span v-if="card.matched" class="match-check" aria-label="已配对">✓</span>
        <div class="card-content">
          <template v-if="card.type === 'word'">
            <strong class="card-word" :class="wordSize" :lang="w.language === 'ja' ? 'ja' : 'en'">{{ w.word }}</strong>
            <span v-if="w.reading && !(w.kind === 'phrase' && w.reading === w.word)" class="card-reading" :lang="w.language === 'ja' ? 'ja' : 'en'">
              {{ w.language === 'ja' ? w.reading : '/' + w.reading + '/' }}
            </span>
          </template>
          <template v-else>
            <span v-if="w.pos" class="card-pos">{{ w.pos }}</span>
            <strong class="card-meaning" :class="wordSize" lang="zh-CN">{{ w.meaning }}</strong>
          </template>
        </div>
      </div>
    </div>
    <button
      type="button"
      class="flip-control"
      :aria-label="visible ? (card.type === 'word' ? w.word : w.meaning) : '翻开第 ' + (index + 1) + ' 张卡片'"
      :aria-pressed="visible"
      :aria-disabled="visible"
      @click="emit('flip', card.uid)"
    ></button>
    <SpeakButton
      v-show="visible && card.type === 'word'"
      class="card-speaker"
      :word="w"
      :active="visible"
    />
  </div>
</template>

<style scoped>
.memory-card {
  position: relative;
  min-width: 0;
  height: 154px;
  perspective: 1000px;
  border-radius: 16px;
}
.card-inner {
  position: absolute;
  inset: 0;
  transform-style: preserve-3d;
  -webkit-transform-style: preserve-3d;
  transition: transform 0.48s cubic-bezier(0.2, 0.75, 0.25, 1);
}
.revealed .card-inner {
  transform: rotateY(180deg);
}
.card-face {
  position: absolute;
  inset: 0;
  border-radius: 16px;
  backface-visibility: hidden;
  -webkit-backface-visibility: hidden;
  overflow: hidden;
  box-shadow: 0 3px 10px rgba(39, 57, 47, 0.06);
}
.card-back {
  display: grid;
  place-items: center;
  background:
    radial-gradient(circle at center, rgba(255,255,255,.13) 0, rgba(255,255,255,.13) 31%, transparent 32%),
    repeating-linear-gradient(135deg, rgba(255,255,255,.045) 0 2px, transparent 2px 12px),
    var(--accent);
  border: 1px solid var(--accent);
  color: #fff;
  transition: filter .15s, transform .15s;
}
.card-back::before {
  content: "";
  position: absolute;
  inset: 8px;
  border: 1px solid rgba(255,255,255,.16);
  border-radius: 10px;
}
.back-corner {
  position: absolute;
  top: 15px;
  left: 16px;
  font-size: 11px;
  letter-spacing: .08em;
  opacity: .6;
  font-variant-numeric: tabular-nums;
}
.back-symbol {
  font-family: Georgia, "Hiragino Sans", serif;
  font-size: 34px;
  opacity: .9;
}
.memory-card:not(.revealed):hover .card-back {
  filter: brightness(1.12);
}
.card-front {
  transform: rotateY(180deg);
  background: #fff;
  border: 1px solid #cbd8cd;
  padding: 13px 10px;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
}
.meaning .card-front {
  background: #fffaf0;
  border-color: #e9deca;
}
.matched .card-front {
  background: #eaf4e9;
  border-color: #a7c9a8;
}
.mismatch .card-front {
  background: #fff3ed;
  border-color: #dfaa91;
}
.card-label {
  position: absolute;
  top: 11px;
  left: 13px;
  color: var(--muted);
  font-size: 11px;
  letter-spacing: .04em;
}
.match-check {
  position: absolute;
  right: 12px;
  top: 9px;
  color: #397a4c;
  font-weight: 700;
  font-size: 14px;
}
.card-content {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: 5px;
  width: 100%;
  text-align: center;
  padding: 20px 0 24px;
  overflow-wrap: anywhere;
}
.meaning .card-content { padding: 20px 0 4px; }
.card-word, .card-meaning {
  font-size: 27px;
  line-height: 1.25;
  font-weight: 650;
  letter-spacing: -.015em;
}
.card-meaning { font-size: 22px; font-weight: 550; }
.card-word.medium, .card-meaning.medium { font-size: 21px; }
.card-word.small, .card-meaning.small { font-size: 17px; }
.card-reading {
  color: var(--muted);
  font-size: 14px;
  line-height: 1.3;
}
.card-pos { font-size: 12px; color: var(--muted); font-style: italic; }
.flip-control {
  position: absolute;
  inset: 0;
  width: 100%;
  height: 100%;
  padding: 0;
  border: 0;
  border-radius: 16px;
  background: transparent;
  z-index: 1;
}
.revealed .flip-control { cursor: default; }
.card-speaker {
  position: absolute;
  z-index: 2;
  bottom: 10px;
  left: 50%;
  transform: translateX(-50%);
  width: 29px;
  height: 29px;
}
@media (max-width: 600px) {
  .memory-card { height: 128px; }
  .card-face { border-radius: 12px; }
  .flip-control { border-radius: 12px; }
  .card-back::before { inset: 5px; border-radius: 8px; }
  .back-corner { top: 9px; left: 11px; font-size: 10px; }
  .back-symbol { font-size: 27px; }
  .card-label { top: 7px; left: 8px; font-size: 9px; }
  .match-check { right: 6px; top: 5px; font-size: 12px; }
  .card-content { padding: 18px 0 29px; gap: 2px; }
  .card-front { padding: 6px 5px; }
  .card-word { font-size: 20px; }
  .card-meaning { font-size: 17px; }
  .card-word.medium { font-size: 16px; }
  .card-word.small { font-size: 13px; }
  .card-meaning.medium { font-size: 15px; }
  .card-meaning.small { font-size: 13px; }
  .card-reading { font-size: 11px; }
  .card-pos { font-size: 10px; }
  .card-speaker { bottom: 5px; width: 25px; height: 25px; }
  .card-speaker :deep(svg) { width: 14px; height: 14px; }
}
@media (prefers-reduced-motion: reduce) {
  .card-inner { transition-duration: .01s; }
}
.memory-card.phrase-memory { height: 220px; }
.phrase-memory .card-content { padding: 23px 2px 34px; gap: 8px; overflow-wrap: normal; }
.phrase-memory.meaning .card-content { padding: 23px 2px 10px; }
.phrase-memory .card-word,
.phrase-memory .card-word.medium,
.phrase-memory .card-word.small { font-size: 19px; line-height: 1.4; letter-spacing: 0; }
.phrase-memory .card-meaning,
.phrase-memory .card-meaning.medium,
.phrase-memory .card-meaning.small { font-size: 18px; line-height: 1.45; }
.phrase-memory .card-word[lang='ja'] { overflow-wrap: anywhere; }
.phrase-memory .card-reading { font-size: 14px; line-height: 1.45; }
@media (max-width: 600px) {
  .memory-card.phrase-memory { height: 220px; }
  .phrase-memory .card-content { padding: 24px 3px 34px; gap: 7px; }
  .phrase-memory.meaning .card-content { padding: 24px 3px 10px; }
  .phrase-memory .card-word,
  .phrase-memory .card-word.medium,
  .phrase-memory .card-word.small { font-size: 16px; line-height: 1.4; }
  .phrase-memory .card-meaning,
  .phrase-memory .card-meaning.medium,
  .phrase-memory .card-meaning.small { font-size: 16px; line-height: 1.45; }
  .phrase-memory .card-reading { font-size: 13px; line-height: 1.45; }
  .phrase-memory .card-speaker { width: 28px; height: 28px; }
}
</style>
