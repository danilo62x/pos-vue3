<template>
  <div class="flex items-center gap-3 py-3">
    <img :src="product.image" alt="" class="h-11 w-11 shrink-0 rounded-lg object-cover" />
    <div class="min-w-0 flex-1">
      <p class="truncate text-sm font-medium text-heading">{{ product.name }}</p>
      <p class="text-xs text-muted">{{ product.sku }}</p>
    </div>
    <div class="hidden sm:block">
      <StockBadge :product="product" />
    </div>
    <span class="w-20 text-right text-sm font-semibold text-heading">
      {{ formatCurrency(product.price, locale) }}
    </span>
    <slot name="action" />
  </div>
</template>

<script setup lang="ts">
import { useI18n } from 'vue-i18n'
import type { Product } from '@/data/types'
import { formatCurrency } from '@/lib/format'
import StockBadge from './StockBadge.vue'

defineProps<{ product: Product }>()
const { locale } = useI18n()
</script>
