<script setup>
import { RouterLink, RouterView } from "vue-router"

import { useVocabularyStore } from './stores/vocabulary'

const base = import.meta.env.BASE_URL
const vocab = useVocabularyStore()
</script>

<template>
  <div class="app-shell">
    <header class="site-header">
      <div class="container header-inner">
        <RouterLink to="/" class="brand">
          <span class="brand-mark" aria-hidden="true"><i></i><i></i></span>
          <span>WordFlip</span>
        </RouterLink>
        <nav class="main-nav" aria-label="主导航">
          <RouterLink to="/" :class="{ active: ['home', 'game', 'result'].includes($route.name) }">翻牌游戏</RouterLink>
          <RouterLink :to="{ name: 'phrases', params: { language: vocab.language, scene: vocab.phraseSelections[vocab.language] === 'scene-all' ? 'restaurant' : vocab.phraseSelections[vocab.language].replace('scene-', '') } }" :class="{ active: $route.name === 'phrases' }">场景会话</RouterLink>
        </nav>
      </div>
    </header>
    <RouterView />
    <footer class="container footer">
      <span>每次记住一点，积累更多语言。</span>
      <span
        >英语词库来源：<a
          href="https://github.com/skywind3000/ECDICT"
          target="_blank"
          rel="noopener noreferrer"
          >ECDICT</a
        >
        ·
        <a :href="base + 'data/ECDICT-LICENSE.txt'" target="_blank" rel="noopener noreferrer"
          >MIT 许可证</a
        ></span
      >
    </footer>
  </div>
</template>

<style scoped>
.app-shell {
  min-height: 100vh;
  min-height: 100svh;
  display: flex;
  flex-direction: column;
}
.site-header {
  background: rgba(255, 255, 255, 0.75);
  border-bottom: 1px solid var(--line);
}
.header-inner {
  height: 72px;
  display: flex;
  align-items: center;
  justify-content: space-between;
}
.brand {
  display: inline-flex;
  align-items: center;
  gap: 11px;
  color: var(--text);
  text-decoration: none;
  font-weight: 750;
  font-size: 19px;
  letter-spacing: -0.02em;
}
.brand-mark {
  width: 35px;
  height: 35px;
  border-radius: 10px;
  background: var(--accent);
  position: relative;
  display: inline-block;
}
.brand-mark i {
  position: absolute;
  width: 13px;
  height: 18px;
  border: 1.5px solid white;
  border-radius: 3px;
  top: 8px;
}
.brand-mark i:first-child {
  left: 7px;
  transform: rotate(-12deg);
}
.brand-mark i:last-child {
  left: 16px;
  transform: rotate(12deg);
  background: var(--accent);
}
.header-note {
  color: var(--muted);
  font-size: 13px;
}
.header-note b {
  margin: 0 8px;
  font-weight: 400;
}
.app-shell > main {
  width: 100%;
}
.footer {
  width: 100%;
  margin-top: auto;
  padding-top: 38px;
  padding-bottom: 24px;
  display: flex;
  justify-content: space-between;
  gap: 12px;
  color: var(--muted);
  font-size: 12px;
}
.footer a {
  color: inherit;
  text-underline-offset: 3px;
}
@media (max-width: 600px) {
  .header-inner {
    height: 60px;
  }
  .brand {
    font-size: 17px;
  }
  .brand-mark {
    transform: scale(0.9);
    transform-origin: left center;
  }
  .footer {
    flex-direction: column;
    align-items: center;
    padding-top: 28px;
    font-size: 11px;
  }
}
.main-nav { display: flex; align-items: center; gap: 6px; }
.main-nav a { padding: 7px 12px; border-radius: 9px; text-decoration: none; color: var(--muted); font-size: 14px; }
.main-nav a.active { background: var(--soft); color: var(--accent); font-weight: 600; }
@media (max-width: 600px) {
  .main-nav { gap: 2px; }
  .main-nav a { padding: 6px 8px; font-size: 13px; }
}
</style>
