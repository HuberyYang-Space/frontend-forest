import NProgress from 'nprogress'
import { createApp } from 'vue'
import { createRouter, createWebHistory } from 'vue-router'
import { handleHotUpdate, routes } from 'vue-router/auto-routes'
import App from './App.vue'
import { protectNavigation } from './navigation'
import '~/styles/index.scss'

const router = createRouter({
  history: createWebHistory(),
  routes: [
    ...routes,
    { path: '/:pathMatch(.*)*', redirect: '/404' },
  ],
})

if (import.meta.hot) {
  handleHotUpdate(router)
}

router.beforeEach(() => {
  NProgress.start()
})

protectNavigation(router)
router.onError(() => NProgress.done())
router.afterEach(() => {
  NProgress.done()
})

createApp(App).use(router).mount('#app')
