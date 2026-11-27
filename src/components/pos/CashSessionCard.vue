<template>
  <div v-if="!cash.session" class="surface-card rounded-2xl border p-6 text-center">
    <span class="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-gray-100 text-gray-500 dark:bg-gray-800">
      <IconBase name="banknote" :size="26" />
    </span>
    <h3 class="mt-4 font-semibold text-heading">{{ t('cash.closedTitle') }}</h3>
    <p class="mt-1 text-sm text-muted">{{ t('cash.closedDesc') }}</p>
  </div>

  <div v-else class="surface-card rounded-2xl border p-6">
    <div class="flex items-center justify-between">
      <div class="flex items-center gap-3">
        <span class="flex h-11 w-11 items-center justify-center rounded-xl bg-success-50 text-success-600 dark:bg-success-500/15">
          <IconBase name="banknote" :size="22" />
        </span>
        <div>
          <h3 class="font-semibold text-heading">{{ t('cash.sessionTitle') }}</h3>
          <p class="text-xs text-muted">
            {{ t('cash.openedAt') }} {{ formatDateTime(cash.session.openedAt, locale) }} · {{ cash.session.operator }}
          </p>
        </div>
      </div>
      <span class="inline-flex items-center gap-1.5 rounded-full bg-success-50 px-3 py-1 text-xs font-medium text-success-700 dark:bg-success-500/15 dark:text-success-500">
        <span class="h-1.5 w-1.5 rounded-full bg-success-500" />
        {{ t('cash.statusOpen') }}
      </span>
    </div>

    <dl class="mt-6 grid grid-cols-2 gap-4 sm:grid-cols-3">
      <Stat :label="t('cash.opening')" :value="formatCurrency(cash.session.openingAmount, locale)" />
      <Stat :label="t('cash.salesTotal')" :value="formatCurrency(cash.totalSales(), locale)" accent="success" />
      <Stat :label="t('cash.suprimentos')" :value="formatCurrency(suprimentos, locale)" />
      <Stat :label="t('cash.sangrias')" :value="`- ${formatCurrency(sangrias, locale)}`" accent="error" />
      <Stat :label="t('cash.expected')" :value="formatCurrency(cash.expectedCash(), locale)" accent="brand" />
    </dl>
  </div>
</template>

<script setup lang="ts">
import { computed, h, type FunctionalComponent } from 'vue'
import { useI18n } from 'vue-i18n'
import { useCashStore } from '@/stores/cash'
import { formatCurrency, formatDateTime } from '@/lib/format'
import IconBase from '@/components/ui/IconBase.vue'

const { t, locale } = useI18n()
const cash = useCashStore()

const sangrias = computed(
  () => cash.session?.movements.filter((m) => m.type === 'sangria').reduce((s, m) => s + m.amount, 0) ?? 0
)
const suprimentos = computed(
  () => cash.session?.movements.filter((m) => m.type === 'suprimento').reduce((s, m) => s + m.amount, 0) ?? 0
)

const Stat: FunctionalComponent<{ label: string; value: string; accent?: 'success' | 'error' | 'brand' }> = (props) => {
  const color =
    props.accent === 'success'
      ? 'text-success-600'
      : props.accent === 'error'
        ? 'text-error-500'
        : props.accent === 'brand'
          ? 'text-brand-600'
          : 'text-heading'
  return h('div', { class: 'rounded-xl bg-gray-50 p-4 dark:bg-gray-800/50' }, [
    h('dt', { class: 'text-xs text-muted' }, props.label),
    h('dd', { class: `mt-1 text-lg font-bold ${color}` }, props.value),
  ])
}
</script>
