<script setup>
import { speak, speakingId, speechSupported, voiceLabel } from '@/utils/speech'
defineProps({
  word: { type: Object, required: true },
  active: { type: Boolean, default: true },
  rate: { type: Number, default: 1 },
})
</script>

<template>
  <button
    type="button"
    class="speak-button"
    :class="{ speaking: speakingId === word.id }"
    :disabled="!speechSupported || !active"
    :title="speechSupported ? `${voiceLabel(word)} · 朗读 ${word.word}` : '当前浏览器不支持语音朗读'"
    :aria-label="'朗读 ' + word.word"
    @click.stop="speak(word, rate)"
  >
    <svg viewBox="0 0 24 24" width="17" height="17" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
      <path d="M11 5 6 9H3v6h3l5 4V5Z" />
      <path d="M15 9a4 4 0 0 1 0 6M18 6a8 8 0 0 1 0 12" />
    </svg>
  </button>
</template>

<style scoped>
.speak-button {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  flex: none;
  width: 34px;
  height: 34px;
  padding: 0;
  border: 1px solid var(--line);
  border-radius: 50%;
  background: rgba(255, 255, 255, 0.88);
  color: var(--accent);
  transition: background 0.15s, color 0.15s;
}
.speak-button:hover:not(:disabled), .speak-button.speaking {
  background: var(--accent);
  color: white;
}
.speak-button:disabled {
  opacity: 0.4;
  cursor: default;
}
</style>
