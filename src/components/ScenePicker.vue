<script setup>
import { computed, nextTick, ref } from 'vue'

const props = defineProps({
  books: { type: Array, required: true },
  current: { type: Object, required: true },
  disabled: Boolean,
})
const emit = defineEmits(['select'])
const dialog = ref(null)
const search = ref('')
const filter = ref('all')
const hasTalks = computed(() => props.books.some(book => book.talk))
const matches = computed(() => {
  const query = search.value.toLowerCase().trim()
  return props.books.filter(book => {
    if (filter.value !== 'all' && Boolean(book.talk) !== (filter.value === 'ted')) return false
    return [book.title, book.description, book.talk?.speaker, book.talk?.title, book.talk && 'TED 演讲']
      .filter(Boolean).join(' ').toLowerCase().includes(query)
  })
})

async function open(type = 'all') {
  search.value = ''
  filter.value = type
  await nextTick()
  dialog.value.showModal()
  dialog.value.querySelector('.results').scrollTop = 0
  dialog.value.querySelector('[aria-current="true"]')?.scrollIntoView({ block: 'nearest' })
}
function choose(book) {
  dialog.value.close()
  emit('select', book)
}
defineExpose({ open })
</script>

<template>
  <div class="picker">
    <button type="button" class="trigger" aria-haspopup="dialog" :disabled="disabled" @click="open()">
      <svg viewBox="0 0 24 24" aria-hidden="true">
        <path d="M3 6h18M3 12h18M3 18h12" />
      </svg>
      <strong>{{ current.title }}</strong>
      <span>{{ current.count }} 句</span>
      <svg class="chevron" viewBox="0 0 24 24" aria-hidden="true"><path d="m6 9 6 6 6-6"/></svg>
    </button>
    <dialog ref="dialog" class="panel" aria-labelledby="pick-title" @click.self="dialog.close()">
      <div class="picker-body">
        <div class="heading">
          <h2 id="pick-title">选择主题</h2>
          <button type="button" class="close" autofocus aria-label="关闭主题选择" @click="dialog.close()">×</button>
        </div>
        <input v-model="search" type="search" aria-label="搜索主题" :placeholder="hasTalks ? '搜索场景、演讲或讲者' : '搜索场景'" />
        <div v-if="hasTalks" role="group" aria-label="筛选类型" class="switch-group">
          <button type="button" :aria-pressed="filter === 'all'" @click="filter = 'all'">全部</button>
          <button type="button" :aria-pressed="filter === 'daily'" @click="filter = 'daily'">场景会话</button>
          <button type="button" :aria-pressed="filter === 'ted'" @click="filter = 'ted'">TED 演讲</button>
        </div>
        <div class="results">
          <button
            v-for="book in matches" :key="book.id" type="button" class="item"
            :aria-current="book.id === current.id" @click="choose(book)"
          >
            <span>
              <strong><small v-if="book.talk">TED </small>{{ book.title }}</strong>
              <span class="subtitle">{{ book.talk?.speaker || book.description }}</span>
            </span>
            <span>{{ book.count }} 句</span>
          </button>
          <p v-if="!matches.length" role="status">没有匹配的主题，换个词试试。</p>
        </div>
      </div>
    </dialog>
  </div>
</template>

<style scoped>
.picker { flex: 1; min-width: 0; }
.trigger, .heading, .item { display: flex; align-items: center; gap: 10px; }
.trigger {
  width: 100%;
  min-height: 48px;
  padding: 8px 13px;
  background: white;
  border: 2px solid #608fda;
  box-shadow: 0 3px #c6ddff;
  border-radius: 14px;
  font-weight: 700;
}
.trigger strong { white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
.trigger svg { color: #2765c7; width: 20px; flex: none; fill: none; stroke: currentColor; stroke-width: 2.6; stroke-linecap: round; stroke-linejoin: round; }
.chevron { margin-left: auto; }
.trigger span, .item > span:last-child { font-size: 13px; white-space: nowrap; color: var(--muted); font-weight: 500; }
dialog { padding: 0; width: min(510px, 94vw); color: var(--text); max-height: none; overflow: hidden; }
dialog::backdrop { background: #19335482; }
.picker-body { max-height: min(650px, 85dvh); display: flex; flex-direction: column; gap: 12px; padding: 19px; }
.heading { justify-content: space-between; }
h2 { font-size: 20px; }
.close { border: 0; border-radius: 50%; width: 34px; height: 34px; background: var(--soft); line-height: 1; font-size: 24px; }
input { width: 100%; border: 2px solid var(--line); color: var(--text); border-radius: 11px; padding: 9px 12px; font: inherit; font-size: 16px; }
.results { overflow-y: auto; overscroll-behavior: contain; padding: 5px; }
.item { width: 100%; background: white; border: 2px solid transparent; border-radius: 12px; padding: 9px 12px; text-align: left; justify-content: space-between; }
.item:hover, .item[aria-current="true"] { background: var(--soft); color: #1c54bc; }
.item[aria-current="true"] { border-color: var(--accent); }
.subtitle { display: block; font-size: 13px; color: var(--muted); }
small { font-size: 12px; margin-right: 7px; color: #a0363d; }
.results p { padding: 22px 4px; text-align: center; color: var(--muted); }
@media (max-width: 480px) {
  .trigger { padding-inline: 9px; font-size: 14px; gap: 6px; min-height: 43px; }
  .trigger svg { width: 16px; }
  .trigger span { font-size: 12px; }
  .picker-body { padding: 14px; }
}
</style>
