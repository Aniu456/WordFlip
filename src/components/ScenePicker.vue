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
const category = computed(() => props.current.talk ? 'TED 演讲' : '场景会话')
const matches = computed(() => {
  const query = search.value.toLowerCase().trim()
  return props.books.filter(book => {
    if (!!book.talk !== !!props.current.talk) return false
    return [book.title, book.description, book.talk?.speaker, book.talk?.title, book.talk && 'TED 演讲']
      .filter(Boolean).join(' ').toLowerCase().includes(query)
  })
})

async function open() {
  search.value = ''
  await nextTick()
  dialog.value.showModal()
  dialog.value.querySelector('.results').scrollTop = 0
  dialog.value.querySelector('[aria-current="true"]')?.scrollIntoView({ block: 'nearest' })
}
function choose(book) {
  dialog.value.close()
  emit('select', book)
}
</script>

<template>
  <div class="picker">
    <button type="button" class="trigger" aria-haspopup="dialog" :aria-label="`选择${category}：${current.title}，${current.count} 句`" :disabled="disabled" @click="open">
      <svg viewBox="0 0 24 24" aria-hidden="true">
        <path v-if="current.talk" d="M8 6a4 4 0 1 1 8 0v5a4 4 0 1 1-8 0zM4 11a8 8 0 1 0 16 0M12 19v3" />
        <path v-else d="M6 4h12q3 0 3 3v7q0 3-3 3h-7l-5 4v-4q-3 0-3-3V7q0-3 3-3ZM8 9h8m-8 4h4" />
      </svg>
      <strong>{{ current.title }}</strong>
      <span>{{ current.count }} 句</span>
      <svg class="chevron" viewBox="0 0 24 24" aria-hidden="true"><path d="m6 9 6 6 6-6"/></svg>
    </button>
    <dialog ref="dialog" class="panel" aria-labelledby="pick-title" @click.self="dialog.close()">
      <div class="picker-body">
        <div class="heading">
          <h2 id="pick-title">{{ category }}</h2>
          <button type="button" class="close" autofocus aria-label="关闭主题选择" @click="dialog.close()">×</button>
        </div>
        <input v-model="search" type="search" :aria-label="'搜索' + category" :placeholder="current.talk ? '搜索主题、演讲标题或讲者' : '搜索场景'" />
        <div class="results">
          <button
            v-for="book in matches" :key="book.id" type="button" class="item"
            :aria-current="book.id === current.id" @click="choose(book)"
          >
            <span>
              <strong>{{ book.title }}</strong>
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
.results p { padding: 22px 4px; text-align: center; color: var(--muted); }
@media (max-width: 480px) {
  .trigger { padding-inline: 9px; font-size: 14px; gap: 6px; min-height: 43px; }
  .trigger svg { width: 16px; }
  .trigger span { font-size: 12px; }
  .picker-body { padding: 14px; }
}
</style>
