import assert from 'node:assert/strict'
import test from 'node:test'
import { createMemoryHistory, createRouter } from 'vue-router'
import { protectNavigation, recoverNavigation, retryLocation } from '../src/navigation.ts'

function setup() {
  const router = createRouter({
    history: createMemoryHistory(),
    routes: ['/', '/404', '/500', '/test'].map(path => ({ path, component: {} })),
  })
  protectNavigation(router)
  return router
}

test('明确的导航 5xx 进入 500，手动重试保留原路径', async () => {
  const router = setup()
  await router.push('/')
  const stop = router.beforeEach((to) => {
    if (to.path === '/test')
      throw new Response(null, { status: 503 })
  })
  const next = Promise.withResolvers()
  router.afterEach(to => next.resolve(to.path))
  await assert.rejects(router.push('/test?x=1'))
  assert.equal(await next.promise, '/500')
  await recoverNavigation(router, retryLocation(router))
  assert.equal(router.currentRoute.value.path, '/500')
  stop()
  await recoverNavigation(router, retryLocation(router))
  assert.equal(router.currentRoute.value.fullPath, '/test?x=1')
})
test('非服务端错误和错误页自身失败不会再次跳转', async () => {
  for (const [path, error] of [
    [
      '/test',
      new Error('chunk'),
    ],
    [
      '/test',
      { status: 400 },
    ],
    [
      '/500',
      {
        response: { status: 502 },
      },
    ],
    [
      '/404',
      { status: 503 },
    ],
  ]) {
    const router = setup()
    await router.push('/')
    let calls = 0
    router.beforeEach(() => {
      calls++
      throw error
    })
    await assert.rejects(router.push(path))
    await new Promise(resolve => setImmediate(resolve))
    assert.equal(calls, 1)
    assert.equal(router.currentRoute.value.path, '/')
  }
})
test('重试只接受已匹配的站内正常页面', async () => {
  for (const retry of [
    '//host.test',
    'https://host.test',
    '/404',
    '/500',
    '/missing',
    '/#/500',
    null,
  ]) {
    const router = setup()
    await router.push({
      path: '/500',
      state: { retry },
    })
    assert.equal(retryLocation(router), '/')
  }
})

test('导航和 500 页均失败时停在原页面，不重复进入保护', async () => {
  const router = setup()
  await router.push('/')
  const visited = []
  router.beforeEach((to) => {
    visited.push(to.path)
    throw Object.assign(new Error('网关错误'), {
      response: { status: 502 },
    })
  })
  await assert.rejects(router.push('/test'))
  await new Promise(resolve => setImmediate(resolve))
  assert.deepEqual(visited, ['/test', '/500'])
  assert.equal(router.currentRoute.value.path, '/')
})

for (const destination of ['/404', '/?restored=1']) {
  test(`重新导航至 ${destination} 后，过期的 503 不会盖住当前页面`, async () => {
    const router = setup()
    await router.push('/404')
    const entered = Promise.withResolvers()
    const gate = Promise.withResolvers()
    router.beforeEach(async (to) => {
      if (to.fullPath === '/test') {
        entered.resolve()
        await gate.promise
        throw new Response(null, { status: 503 })
      }
    })
    const old = router.push('/test')
    await entered.promise
    await router.push(destination)
    gate.resolve()
    await assert.rejects(old)
    await new Promise(resolve => setImmediate(resolve))
    assert.equal(router.currentRoute.value.fullPath, destination)
  })
}
