<script setup>
defineProps({
  segments: { type: Array, required: true },
  groups: { type: Array, required: true },
  active: Number,
  selected: Number,
  details: { type: String, required: true },
})
defineEmits(['preview', 'select'])
</script>

<template>
  <template v-for="(part, i) in segments" :key="i">
    <template v-if="part.group === undefined">{{ part.text }}</template>
    <span
      v-else role="button" tabindex="0" class="fragment"
      :class="['tone-' + part.group, { highlighted: active === part.group, implicit: !groups[part.group].translations.length }]"
      :aria-pressed="selected === part.group" :aria-controls="details"
      @mouseenter="$emit('preview', part.group)" @mouseleave="$emit('preview')"
      @focus="$emit('preview', part.group)" @blur="$emit('preview')"
      @click.stop="$emit('select', part.group)"
      @keydown.enter.prevent="$emit('select', part.group)"
      @keydown.space.prevent="$emit('select', part.group)"
    >{{ part.text }}</span>
  </template>
</template>

<style scoped>
.fragment {
  cursor: pointer;
  color: var(--ink);
  border-radius: 4px;
  text-decoration: underline;
  text-decoration-color: var(--mark);
  text-decoration-thickness: 2px;
  text-underline-offset: .2em;
  box-decoration-break: clone;
  -webkit-box-decoration-break: clone;
}
.tone-0 { --ink: #1855ae; --mark: #aacdff; --tint: #daebff; }
.tone-1 { --ink: #006854; --mark: #8edbcc; --tint: #ccf5e8; }
.tone-2 { --ink: #a13257; --mark: #f6b2c7; --tint: #ffe1eb; }
.tone-3 { --ink: #7135ad; --mark: #cfb4ff; --tint: #efdeff; }
.implicit { --ink: #89500b; --mark: #bf842e; --tint: #ffe6a2; text-decoration-style: dotted; }
.fragment.highlighted, .fragment:focus-visible {
  background: var(--tint);
  box-shadow: 0 0 0 2px var(--tint);
  text-decoration-color: currentColor;
  text-decoration-style: solid;
}
</style>
