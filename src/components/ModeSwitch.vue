<script setup>
import { useVocabularyStore } from '@/stores/vocabulary'

defineProps({ disabled: Boolean })
const vocab = useVocabularyStore()
</script>

<template>
  <div class="switch-group mode-switch" role="group" aria-label="游戏玩法">
    <button type="button" :disabled="disabled" :aria-pressed="!vocab.faceUp" @click="vocab.faceUp = false">
      <svg viewBox="0 0 24 24" aria-hidden="true">
        <rect x="4" y="2" width="16" height="20" rx="4" />
        <path d="M9 9a3 3 0 1 1 4.2 2.8Q12 12.4 12 14m0 3h.01" />
      </svg>
      经典翻牌
    </button>
    <button type="button" :disabled="disabled" :aria-pressed="vocab.faceUp" @click="vocab.faceUp = true">
      <svg viewBox="0 0 24 24" aria-hidden="true">
        <path d="M2 12q10-15 20 0-10 15-20 0Z" /><circle cx="12" cy="12" r="3" />
      </svg>
      明牌模式
    </button>
  </div>
</template>

<style scoped>
.mode-switch { border: 1px solid #c8daf6; gap: 3px; }
button { display: flex; justify-content: center; align-items: center; gap: 5px; min-height: 40px; }
svg { width: 20px; fill: none; stroke: currentColor; stroke-linecap: round; stroke-width: 2; }
@media (max-width: 600px) {
  .mode-switch button { padding: 5px 8px; min-height: 34px; }
  svg { display: none; }
}
@media (max-width: 360px) {
  .mode-switch button { padding-inline: 5px; font-size: 12px; }
}
</style>
