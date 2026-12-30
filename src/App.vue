<script setup>
import { computed } from 'vue'
import { RouterLink, RouterView } from 'vue-router'
import { useVocabularyStore } from './stores/vocabulary'

const base = import.meta.env.BASE_URL
const vocab = useVocabularyStore()
const lesson = computed(() => {
  const language = vocab.language
  const scene = vocab.phraseSelections[language].replace(/^scene-/, '')
  return { name: 'phrases', params: { language, scene } }
})
</script>

<template>
  <div class="app-shell">
    <header class="site-header">
      <div class="container header-inner">
        <RouterLink to="/" class="brand">
          <svg width="46" height="46" viewBox="0 0 40 40" stroke="currentColor" stroke-width="2" aria-hidden="true">
            <rect x="4" y="6" width="22" height="29" rx="5" fill="var(--gold)" transform="rotate(-14 15 20)" />
            <g transform="rotate(10 25 20)">
              <rect x="14" y="5" width="22" height="30" rx="5" fill="var(--accent)" />
              <path d="M25 12Q26 19 32 20Q26 21 25 28Q24 21 18 20Q24 19 25 12" fill="white" stroke="none" />
            </g>
          </svg>
          <span>Word<b>Flip</b></span>
        </RouterLink>
        <nav class="main-nav" aria-label="主导航">
          <RouterLink to="/" :class="{ active: ['home', 'game', 'result'].includes($route.name) }">
            <svg viewBox="0 0 24 24" aria-hidden="true">
              <rect x="9" y="5" width="12" height="16" rx="2.5" />
              <path d="M5 18 2.5 6.5A2.5 2.5 0 0 1 4.4 3.6L12 2" />
            </svg>
            <span>翻牌<span class="nav-tail">游戏</span></span>
          </RouterLink>
          <RouterLink :to="lesson" :class="{ active: $route.name === 'phrases' }">
            <svg viewBox="0 0 24 24" aria-hidden="true">
              <path d="M8 19H6.5A3.5 3.5 0 0 1 3 15.5v-8A3.5 3.5 0 0 1 6.5 4h11A3.5 3.5 0 0 1 21 7.5v8a3.5 3.5 0 0 1-3.5 3.5H13l-5 3zM8 10v3m4-5v7m4-5v3" />
            </svg>
            <span>点读<span class="nav-tail">卡片</span></span>
          </RouterLink>
          <RouterLink :to="{ name: 'sentences', params: lesson.params }" :class="{ active: $route.name === 'sentences' }">
            <svg viewBox="0 0 24 24" aria-hidden="true">
              <rect x="2" y="4" width="8" height="6" rx="2"/>
              <rect x="14" y="4" width="8" height="6" rx="2"/>
              <path d="M2 17h18m-5-4 5 4-5 4"/>
            </svg>
            <span><span class="nav-tail">听音</span>拼句</span>
          </RouterLink>
        </nav>
      </div>
    </header>
    <RouterView />
    <footer class="container footer">
      <span>
        英语词库：<a href="https://github.com/skywind3000/ECDICT" target="_blank" rel="noopener noreferrer">ECDICT</a>
        ·
        <a :href="base + 'data/ECDICT-LICENSE.txt'" target="_blank" rel="noopener noreferrer">MIT 许可证</a>
        ·
        <a :href="base + 'audio/credits.html'" target="_blank" rel="noopener noreferrer">语音试听与来源</a>
      </span>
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
.header-inner {
  max-width: 1160px;
  min-height: clamp(68px, 10svh, 92px);
  display: flex;
  flex-wrap: wrap;
  gap: 4px;
  align-items: center;
  justify-content: space-between;
}
.brand {
  display: inline-flex;
  align-items: center;
  gap: 8px;
  color: var(--text);
  text-decoration: none;
  font: 1000 35px/1 ui-rounded, "Arial Rounded MT Bold", system-ui, sans-serif;
  letter-spacing: -.045em;
  transform: rotate(-3deg);
}
.brand span {
  color: white;
  paint-order: stroke fill;
  -webkit-text-stroke: .15em var(--text);
  filter: drop-shadow(0 3px var(--text));
}
.brand b { color: var(--gold); font-weight: inherit; }
.main-nav { display: flex; gap: 12px; }
.main-nav a {
  display: flex;
  align-items: center;
  gap: 7px;
  padding: 9px 17px;
  background: white;
  border: 2px solid var(--text);
  border-radius: 28px;
  box-shadow: inset 0 -3px #d8eafd, 0 2px var(--text);
  text-decoration: none;
  color: var(--text);
  font-size: 15px;
  font-weight: 700;
  transition: transform .15s;
}
.main-nav svg {
  width: 18px;
  fill: none;
  stroke: currentColor;
  stroke-width: 2.2;
  stroke-linejoin: round;
  stroke-linecap: round;
}
.main-nav a.active {
  background: var(--accent);
  color: white;
  box-shadow: inset 0 2px #72bafe, inset 0 -3px #205ec6, 0 2px var(--text);
}
.main-nav a:hover { transform: translateY(-2px); }
.main-nav a:active { transform: translateY(2px); }
.footer {
  margin-top: auto;
  padding-block: 28px max(20px, env(safe-area-inset-bottom));
  text-align: center;
  color: #325966;
  font-size: 12px;
}
.footer span { display: inline-block; background: #ffffffa1; border-radius: 18px; padding: 4px 12px; }
.footer a {
  color: inherit;
  text-underline-offset: 3px;
}
@media (max-width: 600px) {
  .header-inner { min-height: 58px; }
  .brand { font-size: clamp(20px, 6.3vw, 28px); gap: 5px; }
  .brand svg { width: 32px; }
  .main-nav { gap: 6px; }
  .main-nav a { padding: 8px; gap: 4px; font-size: 13px; }
  .main-nav svg { width: 16px; }
}
@media (max-width: 500px) {
  .main-nav svg { display: none; }
}
@media (max-width: 410px) {
  .nav-tail { display: none; }
  .main-nav a { padding-inline: 10px; }
}
</style>
