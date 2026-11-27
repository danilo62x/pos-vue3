<template>
  <span :class="`inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-xs font-medium ${cls}`">
    <span :class="`h-1.5 w-1.5 rounded-full ${out ? 'bg-error-500' : low ? 'bg-warning-500' : 'bg-success-500'}`" />
    {{ product.stock }} {{ product.unit }} · {{ label }}
  </span>
</template>

<script setup lang="ts">
import { computed } from 'vue'
import { useI18n } from 'vue-i18n'
import type { Product } from '@/data/types'

const props = defineProps<{ product: Product }>()
const { t } = useI18n()

const out = computed(() => props.product.stock === 0)
const low = computed(() => !out.value && props.product.stock <= props.product.minStock)

const cls = computed(() =>
  out.value
    ? 'bg-error-50 text-error-600 dark:bg-error-500/15 dark:text-error-500'
    : low.value
      ? 'bg-warning-50 text-warning-700 dark:bg-warning-500/15 dark:text-warning-500'
      : 'bg-success-50 text-success-700 dark:bg-success-500/15 dark:text-success-500'
)

const label = computed(() =>
  out.value ? t('products.outOfStock') : low.value ? t('products.low') : t('products.ok')
)
</script>
