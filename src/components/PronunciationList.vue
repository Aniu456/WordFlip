<script setup>
import { computed, ref, watch } from 'vue'
import { useVocabularyStore } from '@/stores/vocabulary'
import { speak, speakingId, voiceLabel } from '@/utils/speech'
import SpeechNotice from './SpeechNotice.vue'
import SpeakButton from './SpeakButton.vue'
import AlignedLine from './AlignedLine.vue'
import { alignment } from '@/utils/alignment'

const props = defineProps({
  words: { type: Array, required: true },
  offset: { type: Number, default: 0 },
})
const vocab = useVocabularyStore()
const visitorRoles = new Set(['你', '顾客', '住客', '旅客', '游客', '乘客', '患者', '来电人', '读者', '失主', '租客'])
const slow = ref(false)
const rate = computed(() => slow.value ? 0.65 : 1)
const rows = computed(() => props.words.map(word => ({ word, note: alignment(word) })))
const expanded = ref(null)
const selected = ref()
const preview = ref({})
const hasNotes = computed(() => rows.value.some(row => row.note))
const pair = computed(() => rows.value.find(r => r.word.id === expanded.value)?.note?.groups[selected.value])

function toggle(id, group) {
  if (expanded.value === id && (group === undefined || group === selected.value)) {
    expanded.value = null
    selected.value = undefined
    return
  }
  expanded.value = id
  selected.value = group
}

function lineProps(word, note) {
  const pinned = expanded.value === word.id ? selected.value : undefined
  return {
    groups: note.groups,
    active: preview.value.id === word.id ? preview.value.group : pinned,
    selected: pinned,
    details: 'grammar-' + word.id,
    onPreview: group => { preview.value = group === undefined ? {} : { id: word.id, group } },
    onSelect: group => {
      toggle(word.id, group)
      speak(word, rate.value)
    },
  }
}

watch([() => props.words, () => vocab.hints.aligned], () => {
  expanded.value = null
  selected.value = undefined
  preview.value = {}
})
</script>

<template>
  <section class="panel pronunciation">
    <div class="list-heading">
      <slot />
      <div class="switch-group" role="group" aria-label="朗读语速">
        <button type="button" :aria-pressed="!slow" @click="slow = false">常速</button>
        <button type="button" :aria-pressed="slow" @click="slow = true">慢速</button>
      </div>
      <div class="toggles">
        <label v-if="hasNotes" class="hint-toggle"><input v-model="vocab.hints.aligned" type="checkbox" />同色对照</label>
        <label class="hint-toggle"><input v-model="vocab.hints.soundHint" type="checkbox" />中文谐音</label>
        <label v-if="words[0]?.language === 'ja'" class="hint-toggle"><input v-model="vocab.hints.romaji" type="checkbox" />罗马音</label>
      </div>
    </div>
    <p v-if="hasNotes && vocab.hints.aligned" class="guide">点同色片段看对应意思和语法，点喇叭听整句。</p>
    <SpeechNotice />
    <ol class="phrase-list">
      <li
        v-for="({ word, note }, index) in rows"
        :key="word.id"
        class="phrase-card"
        :class="{ playing: speakingId === word.id }"
        @click="speak(word, rate)"
      >
        <span class="number">{{ String(offset + index + 1).padStart(2, '0') }}</span>
        <div class="meaning">
          <span v-if="word.speaker" class="speaker-role" :class="{ visitor: visitorRoles.has(word.speaker) }">{{ word.speaker }}</span>
          <strong class="translation">
            <AlignedLine v-if="note && vocab.hints.aligned" :segments="note.translation" v-bind="lineProps(word, note)" />
            <template v-else>{{ word.pos ? word.pos + ' ' : '' }}{{ word.meaning }}</template>
          </strong>
          <p v-if="vocab.hints.soundHint" class="sound-hint">{{ word.soundHint }}</p>
        </div>
        <div class="reading">
          <strong class="original" :lang="word.language">
            <AlignedLine v-if="note && vocab.hints.aligned" :segments="note.original" v-bind="lineProps(word, note)" />
            <template v-else>{{ word.word }}</template>
          </strong>
          <p v-if="word.reading && word.reading !== word.word" :lang="word.language">
            {{ word.language === 'ja' ? word.reading : '/' + word.reading + '/' }}
          </p>
          <p v-if="word.romaji && vocab.hints.romaji" class="romaji" lang="ja-Latn">{{ word.romaji }}</p>
        </div>
        <div class="playback">
          <SpeakButton class="phrase-speaker" :word="word" :rate="rate" />
          <button
            v-if="note" class="grammar-button" type="button"
            :aria-expanded="expanded === word.id" :aria-controls="'grammar-' + word.id"
            :aria-label="`第 ${offset + index + 1} 句语法`" @click.stop="toggle(word.id)"
          >{{ expanded === word.id ? '收起' : '语法' }}</button>
          <span v-if="word.kind !== 'phrase'">{{ voiceLabel(word) }}</span>
        </div>
        <div v-if="note" v-show="expanded === word.id" :id="'grammar-' + word.id" class="grammar" @click.stop>
          <p v-if="expanded === word.id && pair" class="pair" aria-live="polite">
            <b :lang="word.language">{{ pair.original }}</b> ⇄ {{ pair.translations.join('…') || '中文没有单独对应的词' }}
          </p>
          <strong>{{ note.title }}</strong>
          <p>{{ note.explanation }}</p>
        </div>
      </li>
    </ol>
  </section>
</template>

<style scoped>
.pronunciation { --padding: clamp(14px, 3vw, 28px); padding: 0 var(--padding) 10px; }
.list-heading, .toggles { display: flex; flex-wrap: wrap; align-items: center; gap: 4px 16px; }
.list-heading { padding-block: 12px; }
.guide { color: var(--muted); font-size: 13px; padding-bottom: 10px; }
.list-heading :deep(h2) { font-size: 19px; margin-right: auto; }
.error { margin: 0 0 12px; }
ol { list-style: none; margin: 0; padding: 0; }
.phrase-card {
  display: grid;
  grid-template-columns: auto minmax(0, 1fr) minmax(0, 1.1fr) auto;
  align-items: center;
  gap: 10px 18px;
  border-top: 1px solid var(--line);
  padding: 11px var(--padding);
  margin-inline: calc(-1 * var(--padding));
  cursor: pointer;
  overflow-wrap: anywhere;
  transition: background .15s;
}
.phrase-card:last-child { border-radius: 0 0 24px 24px; }
.phrase-card:hover { background: #f7fbff; }
.phrase-card.playing { background: #fff8dc; }
.number { color: var(--muted); font-size: 14px; font-weight: 700; font-variant-numeric: tabular-nums; }
.speaker-role {
  display: inline-block;
  margin-right: 7px;
  padding: 2px 6px;
  border-radius: 7px;
  background: #fff0cc;
  color: #8a5412;
  font-size: 12px;
  font-weight: 600;
  vertical-align: 2px;
}
.visitor { color: #305eb9; background: var(--soft); }
strong { font-size: 17px; line-height: 1.7; }
.phrase-card p { margin-top: 4px; font-size: 14px; }
.reading p { color: var(--muted); }
.playback { display: flex; justify-content: center; align-items: center; gap: 10px; color: var(--muted); font-size: 12px; }
.playback:has(span) { flex-direction: column; gap: 6px; }
.grammar-button { border: 1px solid #c4d7ef; padding: 6px 9px; border-radius: 11px; background: #f1f7ff; color: #2456a5; font-size: 13px; font-weight: 650; white-space: nowrap; }
.grammar-button[aria-expanded="true"] { background: #2456a5; color: white; }
.grammar { grid-column: 2 / -1; padding: 12px 16px; border-radius: 14px; background: #f0f7ff; cursor: text; line-height: 1.7; }
.grammar strong { font-size: 15px; }
.grammar .pair { color: #2158b2; margin: 0 0 7px; border-bottom: 1px solid #cfddf3; padding-bottom: 7px; }
.phrase-speaker {
  width: 44px;
  height: 44px;
  color: white;
  background: var(--accent);
  border: 2px solid var(--text);
  box-shadow: inset 0 -4px #2356c5, 0 2px var(--text);
}
.phrase-speaker :deep(svg) { width: 21px; height: 21px; }
.playing .phrase-speaker.speaking { color: var(--text); background: var(--gold); box-shadow: inset 0 -3px #efa932, 0 2px var(--text); }
.phrase-card:active .phrase-speaker { transform: translateY(2px); }
@media (max-width: 680px) {
  .list-heading { padding-block: 12px 8px; }
  .toggles { width: 100%; }
  .phrase-card { grid-template-columns: auto minmax(0, 1fr) auto; gap: 5px 10px; padding-block: 12px; }
  .number { grid-row: 1 / 3; align-self: start; margin-top: 3px; font-size: 12px; }
  .reading { grid-column: 2; }
  .translation { font-size: 16px; }
  .original { font-size: 15px; font-weight: 550; }
  .phrase-card p { margin-top: 2px; font-size: 13px; }
  .playback { grid-area: 1 / 3 / 3; flex-direction: column; gap: 8px; }
  .grammar { grid-column: 1 / -1; padding: 10px 12px; margin-top: 6px; }
}
</style>
