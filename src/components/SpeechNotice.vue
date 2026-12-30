<script setup>
import { retryPlayback, speechError, speechSupported } from '@/utils/speech'
</script>

<template>
  <p v-if="speechError || !speechSupported" class="error" role="alert">
    {{ speechError || '当前浏览器不支持语音朗读。' }}
    <button v-if="retryPlayback" type="button" class="text-button" @click="retryPlayback()">点此重新播放</button>
  </p>
</template>
