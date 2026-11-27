<template>
  <div class="flex items-center gap-3 border-b border-themed py-3 last:border-0">
    <div class="min-w-0 flex-1">
      <p class="truncate text-sm font-medium text-heading">{{ line.name }}</p>
      <p class="text-xs text-muted">{{ line.sku }} · {{ formatCurrency(line.price, locale) }}/{{ line.unit }}</p>
    </div>
    <QuantityStepper :value="line.qty" :max="line.stock" size="sm" @change="(q) => emit('qty', q)" />
    <span class="w-24 text-right text-sm font-semibold text-heading">
      {{ formatCurrency(line.price * line.qty, locale) }}
    </span>
    <button
      type="button"
      class="text-gray-400 transition hover:text-error-500"
      aria-label="Remover"
      @click="emit('remove')"
    >
      <IconBase name="trash" :size="16" />
    </button>
  </div>
</template>

<script setup lang="ts">
import { useI18n } from 'vue-i18n'
import type { CartLine as Line } from '@/stores/pos'
import { formatCurrency } from '@/lib/format'
import QuantityStepper from '@/components/ui/QuantityStepper.vue'
import IconBase from '@/components/ui/IconBase.vue'

defineProps<{ line: Line }>()
const emit = defineEmits<{ qty: [qty: number]; remove: [] }>()
const { locale } = useI18n()
</script>
