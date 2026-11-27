<template>
  <span :class="`inline-flex items-center rounded-full px-2.5 py-1 text-xs font-medium ${STATUS_CLS[status]}`">
    {{ t(`sales.status.${status}`) }}
  </span>
</template>

<script setup lang="ts">
import { useI18n } from 'vue-i18n'
import type { SaleStatus } from '@/data/types'

defineProps<{ status: SaleStatus }>()
const { t } = useI18n()

const STATUS_CLS: Record<SaleStatus, string> = {
  completed: 'bg-success-50 text-success-700 dark:bg-success-500/15 dark:text-success-500',
  refunded: 'bg-error-50 text-error-600 dark:bg-error-500/15 dark:text-error-500',
}
</script>
