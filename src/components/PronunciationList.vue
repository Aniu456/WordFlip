<script setup>
import { computed, ref } from 'vue'
import { useVocabularyStore } from '@/stores/vocabulary'
import { speak, speakingId, speechError, speechSupported, voiceLabel } from '@/utils/speech'
import SpeakButton from './SpeakButton.vue'

defineProps({
  words: { type: Array, required: true },
})
const vocab = useVocabularyStore()
const slow = ref(false)
const rate = computed(() => slow.value ? 0.65 : 1)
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
        <label class="hint-toggle"><input v-model="vocab.hints.soundHint" type="checkbox" />中文谐音</label>
        <label v-if="words[0]?.language === 'ja'" class="hint-toggle"><input v-model="vocab.hints.romaji" type="checkbox" />罗马音</label>
      </div>
    </div>
    <p v-if="speechError || !speechSupported" class="error" role="alert">
      {{ speechError || '当前浏览器不支持语音朗读。' }}
    </p>
    <ol class="phrase-list">
      <li
        v-for="(word, index) in words"
        :key="word.id"
        class="phrase-card"
        :class="{ playing: speakingId === word.id }"
        @click="speak(word, rate)"
      >
        <span class="number">{{ String(index + 1).padStart(2, '0') }}</span>
        <div class="meaning">
          <span v-if="word.speaker" class="speaker-role" :class="{ visitor: ['你', '顾客'].includes(word.speaker) }">{{ word.speaker }}</span>
          <strong class="translation">{{ word.pos ? word.pos + ' ' : '' }}{{ word.meaning }}</strong>
          <p v-if="vocab.hints.soundHint" class="sound-hint">{{ word.soundHint }}</p>
        </div>
        <div class="reading">
          <strong class="original" :lang="word.language">{{ word.word }}</strong>
          <p v-if="word.reading && word.reading !== word.word" :lang="word.language">
            {{ word.language === 'ja' ? word.reading : '/' + word.reading + '/' }}
          </p>
          <p v-if="word.romaji && vocab.hints.romaji" class="romaji" lang="ja-Latn">{{ word.romaji }}</p>
        </div>
        <div class="playback">
          <SpeakButton class="phrase-speaker" :word="word" :rate="rate" />
          <span v-if="word.kind !== 'phrase'">{{ voiceLabel(word) }}</span>
        </div>
      </li>
    </ol>
  </section>
</template>

<style scoped>
.pronunciation { --padding: clamp(14px, 3vw, 28px); padding: 0 var(--padding) 10px; }
.list-heading, .toggles { display: flex; flex-wrap: wrap; align-items: center; gap: 4px 16px; }
.list-heading { padding-block: 16px; }
.list-heading :deep(h2) { font-size: 19px; margin-right: auto; }
.error { margin: 0 0 12px; }
ol { list-style: none; margin: 0; padding: 0; }
.phrase-card {
  display: grid;
  grid-template-columns: auto minmax(0, 1fr) minmax(0, 1.1fr) auto;
  align-items: center;
  gap: 18px;
  border-top: 1px solid var(--line);
  padding: 17px var(--padding);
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
strong { font-size: 17px; }
.phrase-card p { margin-top: 4px; font-size: 14px; }
.reading p { color: var(--muted); }
.playback { display: grid; justify-items: center; gap: 6px; color: var(--muted); font-size: 12px; }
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
  .phrase-card { grid-template-columns: auto minmax(0, 1fr) auto; gap: 5px 10px; padding-block: 15px; }
  .number { grid-row: 1 / 3; align-self: start; margin-top: 3px; font-size: 12px; }
  .reading { grid-column: 2; }
  .translation { font-size: 16px; }
  .original { font-size: 15px; font-weight: 550; }
  .phrase-card p { margin-top: 2px; font-size: 13px; }
  .playback { grid-area: 1 / 3 / 3; }
}
</style>
