<template>
  <div class="relative">
    <span class="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-muted">
      <IconBase name="barcode" :size="22" />
    </span>
    <input
      ref="inputRef"
      v-model="query"
      :placeholder="t('pdv.searchPlaceholder')"
      class="focus-ring h-14 w-full rounded-xl border border-themed bg-card-bg pl-12 pr-4 text-base text-body surface-card"
      @focus="open = true"
      @blur="onBlur"
      @keydown="handleKeyDown"
    />
    <ul
      v-if="open && matches.length > 0"
      class="surface-card absolute z-30 mt-2 max-h-80 w-full overflow-y-auto rounded-xl border py-1 shadow-theme-lg"
    >
      <li v-for="(p, i) in matches" :key="p.id">
        <button
          type="button"
          :disabled="p.stock === 0"
          :class="`flex w-full items-center gap-3 px-3 py-2 text-left transition disabled:opacity-40 ${
            i === active ? 'bg-brand-50 dark:bg-brand-500/10' : 'hover:bg-gray-50 dark:hover:bg-gray-800'
          }`"
          @mousedown.prevent
          @click="pick(p.id)"
          @mouseenter="active = i"
        >
          <img :src="p.image" alt="" class="h-10 w-10 rounded-lg object-cover" />
          <div class="min-w-0 flex-1">
            <p class="truncate text-sm font-medium text-heading">{{ p.name }}</p>
            <p class="text-xs text-muted">{{ p.sku }} · {{ p.barcode }}</p>
          </div>
          <span class="text-sm font-semibold text-heading">{{ formatCurrency(p.price, locale) }}</span>
        </button>
      </li>
    </ul>
  </div>
</template>

<script setup lang="ts">
import { ref, computed, watch, onMounted, onUnmounted } from 'vue'
import { useI18n } from 'vue-i18n'
import { usePosStore } from '@/stores/pos'
import { searchProducts, findByCode } from '@/data/query'
import { formatCurrency } from '@/lib/format'
import IconBase from '@/components/ui/IconBase.vue'

const emit = defineEmits<{ pick: [productId: number] }>()

const { t, locale } = useI18n()
const pos = usePosStore()

const query = ref('')
const open = ref(false)
const active = ref(0)
const inputRef = ref<HTMLInputElement | null>(null)

const matches = computed(() => (query.value.trim() ? searchProducts(pos.products, query.value).slice(0, 8) : []))

watch(query, () => {
  active.value = 0
  open.value = true
})

function pick(id: number) {
  emit('pick', id)
  query.value = ''
  open.value = false
  inputRef.value?.focus()
}

function onBlur() {
  setTimeout(() => (open.value = false), 150)
}

function handleKeyDown(e: KeyboardEvent) {
  if (e.key === 'Enter') {
    e.preventDefault()
    const exact = findByCode(pos.products, query.value)
    if (exact) return pick(exact.id)
    if (matches.value[active.value]) return pick(matches.value[active.value].id)
  } else if (e.key === 'ArrowDown') {
    e.preventDefault()
    active.value = Math.min(matches.value.length - 1, active.value + 1)
  } else if (e.key === 'ArrowUp') {
    e.preventDefault()
    active.value = Math.max(0, active.value - 1)
  } else if (e.key === 'Escape') {
    open.value = false
  }
}

function onGlobalKey(e: KeyboardEvent) {
  if (e.key === '/' && document.activeElement?.tagName !== 'INPUT') {
    e.preventDefault()
    inputRef.value?.focus()
  }
}

onMounted(() => {
  document.addEventListener('keydown', onGlobalKey)
  inputRef.value?.focus()
})
onUnmounted(() => document.removeEventListener('keydown', onGlobalKey))
</script>
