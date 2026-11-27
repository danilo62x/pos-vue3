<template>
  <div class="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
    <div class="mx-auto max-w-2xl text-center">
      <h1 class="text-title-md font-bold text-heading">{{ t('features.title') }}</h1>
      <p class="mt-3 text-muted">{{ t('features.subtitle') }}</p>
    </div>
    <div class="mt-12 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
      <div v-for="key in ITEMS" :key="key" class="surface-card rounded-2xl border p-6 transition hover:shadow-theme-md">
        <span class="flex h-12 w-12 items-center justify-center rounded-xl bg-brand-50 text-brand-500 dark:bg-brand-500/15">
          <IconBase :name="ICONS[key]" :size="24" />
        </span>
        <h3 class="mt-5 text-lg font-semibold text-heading">{{ t(`features.items.${key}.title`) }}</h3>
        <p class="mt-2 text-sm text-muted">{{ t(`features.items.${key}.desc`) }}</p>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { useI18n } from 'vue-i18n'
import { usePageTitle } from '@/composables/usePageTitle'
import IconBase from '@/components/ui/IconBase.vue'

const { t } = useI18n()
usePageTitle(t('features.title'))

const ITEMS = ['pdv', 'stock', 'suppliers', 'cash', 'reports', 'multi'] as const
const ICONS: Record<string, string> = {
  pdv: 'cash-register',
  stock: 'package',
  suppliers: 'truck',
  cash: 'banknote',
  reports: 'bar-chart',
  multi: 'globe',
}
</script>
