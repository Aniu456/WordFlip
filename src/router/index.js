import { createRouter, createWebHashHistory, createWebHistory } from 'vue-router'
import HomeView from '../views/HomeView.vue'
import { useGameStore } from '../stores/game'
import { stopSpeaking } from '../utils/speech'

// Pages 不提供 SPA 路由重写，使用 URL 片段让分享的场景链接可直接打开。
const createHistory = import.meta.env.VITE_GITHUB_PAGES === 'true'
  ? createWebHashHistory
  : createWebHistory

const router = createRouter({
  history: createHistory(import.meta.env.BASE_URL),
  routes: [
    { path: '/', name: 'home', component: HomeView },
    { path: '/phrases/:language(en|ja)?/:scene?', name: 'phrases', component: () => import('../views/PhrasesView.vue') },
    { path: '/sentences/:language(en|ja)?/:scene?', name: 'sentences', component: () => import('../views/PhrasesView.vue') },
    { path: '/game', name: 'game', component: () => import('../views/GameView.vue') },
    { path: '/result', name: 'result', component: () => import('../views/ResultView.vue') },
    { path: '/:pathMatch(.*)*', redirect: '/' },
  ],
  scrollBehavior() {
    return { top: 0 }
  },
})

router.beforeEach((to) => {
  const game = useGameStore()
  const hasResult = game.status === 'reviewing' || game.status === 'finished'
  if (to.name === 'game' && game.status !== 'playing') {
    return hasResult ? { name: 'result' } : { name: 'home' }
  }
  if (to.name === 'result' && !hasResult) {
    return { name: game.status === 'playing' ? 'game' : 'home' }
  }
})

router.afterEach((to, from, failure) => {
  if (failure) return
  if (to.name === 'home' || to.name === 'phrases' || to.name === 'sentences') {
    useGameStore().quit()
    stopSpeaking()
  }
  document.title =
    to.name === 'game' ? '翻牌游戏 · WordFlip' :
    to.name === 'result' ? '本局复习 · WordFlip' :
    to.name === 'sentences' ? '听音拼句 · WordFlip' :
    to.name === 'phrases' ? '点读卡片 · WordFlip' :
    'WordFlip · 英语与日语学习'
})

export default router
