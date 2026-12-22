import type { RouteLocationNormalized, RouteLocationRaw, Router } from 'vue-router'
import { isNavigationFailure, NavigationFailureType } from 'vue-router'

function serverError(error: unknown) {
  if (!error || typeof error !== 'object')
    return false
  const { status, response } = error as { status?: unknown, response?: { status?: unknown } }
  const code = response?.status ?? status
  return typeof code === 'number' && Number.isInteger(code) && code >= 500 && code < 600
}

function isErrorPage(path: string) {
  return /^\/(?:404|500)\/?$/.test(path)
}

export function retryLocation(router: Router) {
  const retry = router.options.history.state?.retry
  if (typeof retry !== 'string' || !retry.startsWith('/') || retry.startsWith('//') || retry.includes('\\'))
    return '/'
  const target = router.resolve(retry)
  return !isErrorPage(target.path) && !target.hash.startsWith('#/') && target.matched.some(record => !record.redirect)
    ? target.fullPath
    : '/'
}

// onError 负责分流，但不会消费导航 Promise 的拒绝。恢复失败时留在当前页，允许再次操作。
export function recoverNavigation(router: Router, destination: RouteLocationRaw) {
  return router.replace(destination).catch(() => undefined)
}

export function protectNavigation(router: Router) {
  let pending: RouteLocationNormalized | undefined
  router.beforeEach((to) => {
    pending = to
    // 兼容旧站分享的哈希链接，普通锚点仍交给页面。
    if (to.path === '/' && to.hash.startsWith('#/')) {
      const path = to.hash.slice(1).split('?')[0]
      if (path !== '/') {
        return isErrorPage(path)
          ? path
          : '/404'
      }
    }
  })
  router.afterEach((to, _from, failure) => {
    // 重复导航会取消在途请求，却不会经过 beforeEach。
    if (pending === to || isNavigationFailure(failure, NavigationFailureType.duplicated))
      pending = undefined
  })
  router.onError((error, to, from) => {
    // 仅处理当前导航明确返回的服务端错误，迟到的失败不能覆盖新页面。
    if (pending === to && !isErrorPage(to.path) && from.path !== '/500' && serverError(error)) {
      void recoverNavigation(router, {
        path: '/500',
        state: { retry: to.fullPath },
      })
    }
  })
}
