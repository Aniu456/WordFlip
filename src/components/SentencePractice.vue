<script setup>
import { nextTick, ref } from 'vue'
import RecallQuiz from './RecallQuiz.vue'
import { useVocabularyStore } from '@/stores/vocabulary'
import { sentenceRound } from '@/utils/recall'

const props = defineProps({
  words: { type: Array, required: true },
  book: { type: Object, required: true },
  language: { type: String, required: true },
})
const vocab = useVocabularyStore()
const lesson = { name: 'phrases', params: { language: props.language, scene: props.book.scene } }
const questions = ref([])
const index = ref(0)
const correct = ref(0)
const title = ref(null)

function start() {
  questions.value = sentenceRound(props.words, vocab.roundSize(props.book))
  index.value = 0
  correct.value = 0
}
async function advance(firstTry) {
  if (firstTry) correct.value++
  index.value++
  if (index.value === questions.value.length) {
    await nextTick()
    title.value?.focus()
    window.scrollTo(0, 0)
  }
}
start()
</script>

<template>
  <RecallQuiz
    v-if="questions[index]" :key="index"
    :topic="book.title" :word="questions[index]" :words="words"
    :number="index + 1" :total="questions.length" :show-sound-hint="vocab.hints.soundHint"
    :exit-to="lesson" @solved="advance"
  />
  <main v-else class="container completed">
    <section class="panel">
      <h1 ref="title" tabindex="-1">{{ questions.length ? '拼句完成！' : '这个主题暂无可拼的句子' }}</h1>
      <p>{{ language === 'ja' ? '日语' : '英语' }} · {{ book.title }}</p>
      <p v-if="questions.length">共完成 {{ questions.length }} 句，首次拼对 <strong>{{ correct }}</strong> 句</p>
      <div>
        <button v-if="questions.length" type="button" class="button primary" @click="start">再练一组</button>
        <RouterLink :to="lesson" class="button secondary">点读复习</RouterLink>
        <RouterLink to="/" class="button secondary">返回首页</RouterLink>
      </div>
    </section>
  </main>
</template>

<style scoped>
.completed { max-width: 660px; margin-top: 6svh; text-align: center; }
.panel { padding: 28px 12px 36px; }
h1 { font-size: 25px; }
p { margin-top: 10px; }
strong { color: #1656bf; font-size: 20px; }
.panel div { display: flex; gap: 14px; justify-content: center; flex-wrap: wrap; margin-top: 20px; }
</style>
