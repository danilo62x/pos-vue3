<template>
  <div class="space-y-4">
    <div class="grid grid-cols-3 gap-2">
      <button
        v-for="m in METHODS"
        :key="m.id"
        type="button"
        :class="`flex flex-col items-center gap-1.5 rounded-xl border px-2 py-3 text-xs font-medium transition ${
          method === m.id
            ? 'border-brand-500 bg-brand-50 text-brand-600 dark:bg-brand-500/10 dark:text-brand-400'
            : 'border-themed text-muted hover:bg-gray-50 dark:hover:bg-gray-800'
        }`"
        @click="method = m.id"
      >
        <IconBase :name="m.icon" :size="22" />
        {{ t(m.labelKey) }}
      </button>
    </div>

    <div v-if="method === 'cash'" class="space-y-2">
      <label class="block text-xs font-medium text-muted">{{ t('pdv.amountReceived') }}</label>
      <input
        v-model="tendered"
        type="number"
        inputmode="decimal"
        :min="0"
        step="0.01"
        :placeholder="formatCurrency(total, locale)"
        class="focus-ring h-12 w-full rounded-lg border border-themed bg-transparent px-3 text-right text-lg font-semibold text-heading"
      />
      <div class="flex flex-wrap gap-2">
        <button
          v-for="q in QUICK"
          :key="q"
          type="button"
          class="rounded-lg border border-themed px-3 py-1.5 text-xs font-medium text-body transition hover:bg-gray-50 dark:hover:bg-gray-800"
          @click="tendered = String(q === 0 ? total : q)"
        >
          {{ q === 0 ? t('pdv.exact') : formatCurrency(q, locale) }}
        </button>
      </div>
    </div>

    <div class="rounded-xl bg-gray-50 p-4 dark:bg-gray-800/50">
      <div class="flex items-center justify-between text-sm">
        <span class="text-muted">{{ t('pdv.total') }}</span>
        <span class="text-xl font-bold text-heading">{{ formatCurrency(total, locale) }}</span>
      </div>
      <div v-if="method === 'cash'" class="mt-2 flex items-center justify-between text-sm">
        <span class="text-muted">{{ t('pdv.change') }}</span>
        <span :class="`font-semibold ${insufficient ? 'text-error-500' : 'text-success-600'}`">
          {{ formatCurrency(change, locale) }}
        </span>
      </div>
    </div>

    <button
      type="button"
      :disabled="disabled || insufficient"
      class="focus-ring flex h-12 w-full items-center justify-center gap-2 rounded-xl bg-brand-500 text-sm font-semibold text-white transition hover:bg-brand-600 disabled:cursor-not-allowed disabled:opacity-50"
      @click="confirm"
    >
      <IconBase name="check-circle" :size="18" />
      {{ t('pdv.finalize') }}
    </button>
  </div>
</template>

<script setup lang="ts">
import { ref, computed, watch } from 'vue'
import { useI18n } from 'vue-i18n'
import type { PaymentMethod } from '@/data/types'
import { formatCurrency } from '@/lib/format'
import IconBase from '@/components/ui/IconBase.vue'

const props = defineProps<{
  total: number
  disabled?: boolean
}>()

const emit = defineEmits<{ confirm: [payment: PaymentMethod, tendered: number] }>()

const { t, locale } = useI18n()

const METHODS: { id: PaymentMethod; icon: string; labelKey: string }[] = [
  { id: 'cash', icon: 'banknote', labelKey: 'payment.cash' },
  { id: 'card', icon: 'credit-card', labelKey: 'payment.card' },
  { id: 'pix', icon: 'pix', labelKey: 'payment.pix' },
]

const QUICK = [0, 50, 100, 200]

const method = ref<PaymentMethod>('cash')
const tendered = ref('')

watch(
  () => props.total,
  () => {
    tendered.value = ''
  }
)

const tenderedNum = computed(() => parseFloat(tendered.value || '0') || 0)
const change = computed(() => (method.value === 'cash' ? Math.max(0, tenderedNum.value - props.total) : 0))
const insufficient = computed(
  () => method.value === 'cash' && tenderedNum.value > 0 && tenderedNum.value < props.total
)

function confirm() {
  if (props.disabled) return
  const value =
    method.value === 'cash' ? (tenderedNum.value >= props.total ? tenderedNum.value : props.total) : props.total
  emit('confirm', method.value, value)
}
</script>
