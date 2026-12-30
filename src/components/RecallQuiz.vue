<script setup>
import { nextTick, onBeforeUnmount, onMounted, ref } from 'vue'
import { makeQuestion, matchesAnswer, mixChoices } from '@/utils/recall'
import { speak, speakingId, speechSupported, stopSpeaking } from '@/utils/speech'
import SpeechNotice from './SpeechNotice.vue'

// 换题时整题重建，重试时保留本题的首次作答记录。
const props = defineProps({
  word: { type: Object, required: true },
  words: { type: Array, required: true },
  number: { type: Number, required: true },
  total: { type: Number, required: true },
  showSoundHint: Boolean,
  topic: String,
  exitTo: { type: [String, Object], default: '/' },
})
const emit = defineEmits(['solved'])
const question = makeQuestion(props.word, props.words)
const { parts, answer } = question
const sentence = parts.length > 0
const choices = ref(question.choices)
const picked = ref([])
const step = ref('answer')
const firstTry = ref(true)
const feedback = ref('')
const heading = ref(null)
const action = ref(null)

function play(rate = 1) {
  if (speechSupported) speak(props.word, rate)
}

function pick(text) {
  if (picked.value.includes(text) || picked.value.length >= answer.length) return
  picked.value.push(text)
  if (!sentence) check()
}

function check() {
  if (matchesAnswer(picked.value, answer)) {
    step.value = 'correct'
    feedback.value = sentence ? '拼对了！跟读一遍吧' : '答对了！'
    play()
    nextTick(() => action.value?.focus())
  } else {
    const index = answer.findIndex((text, i) => picked.value[i] !== text)
    study(sentence ? `第 ${index + 1} 段和录音不同，听听原句` : '再听一次，记住这个意思')
  }
}

function study(message) {
  firstTry.value = false
  step.value = 'study'
  feedback.value = message
  play(0.65)
  nextTick(() => action.value?.focus())
}

function retry() {
  choices.value = mixChoices(choices.value, answer, choices.value)
  picked.value = []
  step.value = 'answer'
  nextTick(() => heading.value?.focus())
}

onMounted(() => {
  heading.value?.focus({ preventScroll: true })
  window.scrollTo(0, 0)
  play()
})
onBeforeUnmount(stopSpeaking)
</script>

<template>
  <main class="container recall">
    <section class="panel" aria-labelledby="quiz-title">
      <div class="quiz-top">
        <h1 id="quiz-title" ref="heading" tabindex="-1">{{ sentence ? '听音拼句' : '再认一次' }}<small v-if="topic">{{ topic }}</small></h1>
        <strong>第 {{ number }} / {{ total }} 题</strong>
      </div>
      <div class="track" aria-hidden="true">
        <span
          v-for="i in total" :key="i"
          :class="{ done: i < number || (i === number && step === 'correct'), current: i === number }"
        ></span>
      </div>
      <div class="prompt">
        <p :lang="sentence ? 'zh-CN' : word.language">{{ sentence ? word.meaning : word.word }}</p>
        <div v-if="speechSupported" class="audio">
          <button type="button" class="button listen" :class="{ playing: speakingId === word.id }" @click="play()">
            <svg viewBox="0 0 24 24" aria-hidden="true">
              <path d="M11 5 6 9H3v6h3l5 4V5Z" />
              <path d="M15 9a4 4 0 0 1 0 6M18 6a8 8 0 0 1 0 12" />
            </svg>
            {{ sentence ? '听原句' : '听发音' }}
          </button>
          <button type="button" class="button secondary" @click="play(0.65)">慢速</button>
        </div>
        <SpeechNotice />
      </div>

      <template v-if="step === 'answer'">
        <template v-if="sentence">
          <p class="instruction">按原句顺序选 {{ answer.length }} 段{{ choices.length > answer.length ? '，有一段多余' : '，点已选片段可撤回' }}</p>
          <div class="assembly" role="group" aria-label="已选片段" aria-live="polite">
            <button
              v-for="(text, i) in picked" :key="text" type="button" class="tile"
              :lang="word.language" :aria-label="'撤回 ' + text" @click="picked.splice(i, 1)"
            >{{ text }} <span aria-hidden="true">×</span></button>
            <span v-for="i in answer.length - picked.length" :key="i" class="slot">{{ picked.length + i }}</span>
          </div>
        </template>
        <p v-else class="instruction">选出对应的中文意思</p>
        <div class="choices" :class="{ meanings: !sentence }">
          <button
            v-for="text in choices" :key="text" type="button" class="button secondary choice"
            :lang="sentence ? word.language : 'zh-CN'"
            :disabled="picked.includes(text) || picked.length === answer.length" @click="pick(text)"
          >{{ text }}</button>
        </div>
        <div class="actions">
          <button type="button" class="text-button study" @click="study(sentence ? '先跟读，再自己拼一次' : '先听一遍，再自己选')">
            {{ sentence ? '看分段讲解' : '不记得了' }}
          </button>
          <button v-if="sentence" type="button" class="button primary check" :disabled="picked.length !== answer.length" @click="check">检查语序</button>
        </div>
      </template>

      <template v-else>
        <p class="feedback" :class="{ correct: step === 'correct' }" role="status">{{ feedback }}</p>
        <p v-if="step === 'study' && picked.length" class="attempt">刚才选了：{{ picked.join(' / ') }}</p>
        <div v-if="sentence" class="guide">
          <div v-for="part in parts" :key="part.text">
            <strong :lang="word.language">{{ part.text }}</strong>
            <span>{{ part.gloss }}</span>
          </div>
        </div>
        <p v-else class="definition">{{ word.meaning }}</p>
        <p v-if="word.reading && word.reading !== word.word" class="reading" :lang="word.language">{{ word.reading }}</p>
        <p v-if="showSoundHint && word.soundHint" class="sound-hint">{{ word.soundHint }}</p>
        <div class="actions">
          <button v-if="step === 'study'" ref="action" type="button" class="button primary" @click="retry">{{ sentence ? '再拼一次' : '再选一次' }}</button>
          <button v-else ref="action" type="button" class="button primary" @click="emit('solved', firstTry)">{{ number === total ? '查看成绩' : '下一题' }}</button>
        </div>
      </template>
    </section>
    <RouterLink class="text-button exit" :to="exitTo">{{ topic ? '返回点读卡片' : '退出本局' }}</RouterLink>
  </main>
</template>

<style scoped>
.recall { max-width: 720px; text-align: center; margin-block: clamp(12px, 5svh, 60px) 0; }
.panel { padding: clamp(16px, 4vw, 32px) clamp(14px, 4vw, 34px) 30px; overflow-wrap: anywhere; }
.quiz-top, .track, .audio, .assembly, .choices, .actions, .guide {
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 12px;
}
.quiz-top { justify-content: space-between; color: #285fc2; font-size: 14px; }
h1 { color: var(--text); font-size: clamp(21px, 4vw, 26px); outline: none; }
h1 small { display: inline-block; margin-left: 8px; color: var(--muted); font-size: 13px; vertical-align: middle; }
.quiz-top > strong { flex: none; }
.track { gap: 5px; margin: 10px 0 20px; }
.track span { flex: 1; height: 9px; background: #deeafb; border-radius: 10px; }
.track .current { background: var(--gold); }
.track .done { background: #28b288; }
.prompt { background: var(--soft); border-radius: 17px; padding: 18px 12px; }
.prompt p:first-child, .definition { font-weight: 800; font-size: clamp(20px, 5vw, 26px); line-height: 1.4; }
.audio { margin-top: 13px; }
.audio .button { font-size: 14px; padding: 8px 16px; gap: 6px; border-radius: 22px; }
.listen { color: white; background: var(--accent); --shine: #78b5ff; --edge: #205fc4; }
.listen.playing { background: #1c5cbe; }
.listen svg { width: 18px; fill: none; stroke: currentColor; stroke-width: 2; stroke-linejoin: round; stroke-linecap: round; }
.instruction, .feedback { margin: 20px 0 12px; color: var(--muted); font-size: 14px; }
.assembly, .choices, .guide { flex-wrap: wrap; gap: 10px; }
.assembly { background: #f6faff; border: 2px dashed #aac7f3; border-radius: 15px; padding: 12px 7px; min-height: 78px; }
.slot { width: 38px; color: #607ba6; border-bottom: 2px solid #aec9eb; }
.tile { background: #dcecff; color: #164fbb; border: 1.5px solid #6ca5f4; padding: 8px 10px; border-radius: 11px; font-weight: 700; }
.tile span { color: #4166a1; }
.choices { margin-top: 18px; }
.choices.meanings { display: grid; }
.choice { font-size: 17px; padding: 10px 14px; border-radius: 14px; }
.choice:disabled { opacity: .35; box-shadow: none; }
.actions { margin-top: 22px; gap: 20px; }
.actions .button { min-width: 144px; }
.feedback { font-weight: 750; color: #9a5817; font-size: 17px; }
.feedback.correct { color: #117454; }
.attempt, .reading, .sound-hint { color: var(--muted); font-size: 14px; margin: 7px 0; }
.sound-hint { color: #926129; }
.guide { align-items: stretch; margin: 15px 0; }
.guide div { background: #fff6d9; border-radius: 12px; padding: 9px 12px; display: grid; align-content: center; gap: 3px; }
.guide span { font-size: 14px; color: #84501b; }
.exit { display: inline-block; margin-top: 20px; color: var(--text); }
@media (max-width: 480px) {
  .choice, .tile { font-size: 15px; padding-inline: 10px; }
  .actions { gap: 14px; }
  .actions .button { min-width: 128px; }
  .guide { display: grid; gap: 6px; }
  .guide div { grid-template-columns: 1fr 1fr; align-items: center; gap: 12px; padding: 8px; }
}
</style>
