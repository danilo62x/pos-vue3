<template>
  <span class="inline-flex items-center gap-1.5 rounded-full bg-gray-100 px-2.5 py-1 text-xs font-medium text-gray-700 dark:bg-gray-800 dark:text-gray-300">
    {{ t(`payment.${payment}`) }}
  </span>
</template>

<script setup lang="ts">
import { useI18n } from 'vue-i18n'
import type { PaymentMethod } from '@/data/types'

defineProps<{ payment: PaymentMethod }>()
const { t } = useI18n()
</script>
