import { watch, onUnmounted, type Ref } from 'vue'

const BASE = 'PDV — Vendas & Estoque'

/** Sets the document title to "<title> · <base>" while the page is mounted. */
export function usePageTitle(title?: string | Ref<string | undefined>) {
  function apply(value?: string) {
    document.title = value ? `${value} · ${BASE}` : BASE
  }

  if (title && typeof title === 'object') {
    watch(title, (v) => apply(v), { immediate: true })
  } else {
    apply(title as string | undefined)
  }

  onUnmounted(() => {
    document.title = BASE
  })
}
