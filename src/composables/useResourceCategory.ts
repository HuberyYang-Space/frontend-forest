import type { Ref } from 'vue'
import type { ResourceCategoryId } from '~/data/resource-categories'
import type { Resource } from '~/data/resource-types'
import { onScopeDispose, readonly, ref, shallowReadonly, shallowRef, watch } from 'vue'

export function useResourceCategory(
  activeId: Readonly<Ref<ResourceCategoryId>>,
  loadCategory: (id: ResourceCategoryId) => Promise<readonly Resource[]>,
) {
  const resources = shallowRef<readonly Resource[]>([])
  const status = ref<'loading' | 'ready' | 'error'>('loading')
  const errorMessage = ref('')
  // 分类随构建发布，只保留成功加载的模块引用，往返切换无需重建骨架。
  const loaded = new Map<ResourceCategoryId, readonly Resource[]>()
  let requestId = 0
  let disposed = false

  async function load() {
    if (disposed)
      return

    const currentRequest = ++requestId
    const id = activeId.value
    const cached = loaded.get(id)
    errorMessage.value = ''
    if (cached) {
      resources.value = cached
      status.value = 'ready'
      return
    }
    resources.value = []
    status.value = 'loading'

    try {
      const result = await loadCategory(id)
      if (currentRequest === requestId && !disposed) {
        loaded.set(id, result)
        resources.value = result
        status.value = 'ready'
      }
    }
    catch {
      if (currentRequest === requestId && !disposed) {
        status.value = 'error'
        errorMessage.value = '该分类暂时无法加载，请重试或重新载入页面。'
      }
    }
  }

  watch(activeId, load, { immediate: true, flush: 'sync' })
  onScopeDispose(() => {
    disposed = true
  })

  return {
    resources: shallowReadonly(resources),
    status: readonly(status),
    errorMessage: readonly(errorMessage),
    retry: load,
  }
}
