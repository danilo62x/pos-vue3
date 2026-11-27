<template>
  <div class="flex h-full flex-col">
    <div class="flex flex-1 flex-col items-center overflow-y-auto px-2 py-4">
      <span class="flex h-14 w-14 items-center justify-center rounded-full bg-success-50 text-success-600 dark:bg-success-500/15">
        <IconBase name="check-circle" :size="30" />
      </span>
      <h3 class="mt-4 text-lg font-semibold text-heading">{{ t('pdv.saleCompleted') }}</h3>
      <p class="text-sm text-muted">{{ sale.code }}</p>

      <div class="mt-5 w-full max-w-sm rounded-xl border border-dashed border-themed bg-gray-50/60 p-4 text-sm dark:bg-gray-900/40">
        <div class="mb-3 flex items-center justify-between text-xs text-muted">
          <span>{{ formatDateTime(sale.createdAt, locale) }}</span>
          <span>{{ sale.operator }}</span>
        </div>
        <div class="space-y-1.5 border-y border-themed py-3">
          <div v-for="it in sale.items" :key="it.productId" class="flex justify-between gap-2">
            <span class="truncate text-body">{{ it.qty }}× {{ it.name }}</span>
            <span class="shrink-0 font-medium text-heading">{{ formatCurrency(it.price * it.qty, locale) }}</span>
          </div>
        </div>
        <div class="mt-3 space-y-1">
          <Row :label="t('pdv.subtotal')" :value="formatCurrency(sale.subtotal, locale)" />
          <Row v-if="sale.discount > 0" :label="t('pdv.discount')" :value="`- ${formatCurrency(sale.discount, locale)}`" />
          <div class="flex justify-between pt-1 text-base font-bold text-heading">
            <span>{{ t('pdv.total') }}</span>
            <span>{{ formatCurrency(sale.total, locale) }}</span>
          </div>
          <Row :label="t(`payment.${sale.payment}`)" :value="formatCurrency(sale.tendered, locale)" />
          <Row v-if="sale.payment === 'cash'" :label="t('pdv.change')" :value="formatCurrency(sale.change, locale)" />
        </div>
      </div>
    </div>

    <div class="flex gap-2 border-t border-themed pt-4">
      <button
        type="button"
        class="flex h-11 flex-1 items-center justify-center gap-2 rounded-lg border border-themed text-sm font-medium text-body transition hover:bg-gray-50 dark:hover:bg-gray-800"
        @click="print"
      >
        <IconBase name="printer" :size="16" />
        {{ t('pdv.print') }}
      </button>
      <button
        type="button"
        class="flex h-11 flex-1 items-center justify-center gap-2 rounded-lg bg-brand-500 text-sm font-medium text-white transition hover:bg-brand-600"
        @click="emit('newSale')"
      >
        <IconBase name="plus" :size="16" />
        {{ t('pdv.newSale') }}
      </button>
    </div>
  </div>
</template>

<script setup lang="ts">
import { h, type FunctionalComponent } from 'vue'
import { useI18n } from 'vue-i18n'
import type { Sale } from '@/data/types'
import { formatCurrency, formatDateTime } from '@/lib/format'
import IconBase from '@/components/ui/IconBase.vue'

defineProps<{ sale: Sale }>()
const emit = defineEmits<{ newSale: [] }>()

const { t, locale } = useI18n()

function print() {
  window.print()
}

const Row: FunctionalComponent<{ label: string; value: string }> = (props) =>
  h('div', { class: 'flex justify-between text-muted' }, [
    h('span', props.label),
    h('span', { class: 'text-body' }, props.value),
  ])
</script>
