<template>
  <div class="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
    <div class="mx-auto max-w-2xl text-center">
      <h1 class="text-title-md font-bold text-heading">{{ t('pricing.title') }}</h1>
      <p class="mt-3 text-muted">{{ t('pricing.subtitle') }}</p>
    </div>

    <div class="mx-auto mt-12 grid max-w-5xl gap-6 lg:grid-cols-3">
      <div
        v-for="plan in PLANS"
        :key="plan.id"
        :class="`surface-card relative flex flex-col rounded-2xl border p-7 ${
          plan.popular ? 'border-brand-500 shadow-theme-lg ring-1 ring-brand-500' : ''
        }`"
      >
        <span
          v-if="plan.popular"
          class="absolute -top-3 left-1/2 -translate-x-1/2 rounded-full bg-brand-500 px-3 py-1 text-xs font-semibold text-white"
        >
          {{ t('pricing.popular') }}
        </span>
        <h3 class="text-lg font-semibold text-heading">{{ t(`pricing.plans.${plan.id}.name`) }}</h3>
        <p class="mt-1 text-sm text-muted">{{ t(`pricing.plans.${plan.id}.desc`) }}</p>
        <div class="mt-5 flex items-baseline gap-1">
          <span class="text-title-sm font-bold text-heading">{{ t(`pricing.plans.${plan.id}.price`) }}</span>
          <span class="text-sm text-muted">{{ t('pricing.monthly') }}</span>
        </div>
        <ul class="mt-6 flex-1 space-y-3">
          <li v-for="f in features(plan.id)" :key="f" class="flex items-start gap-2 text-sm text-body">
            <IconBase name="check-circle" :size="18" class-name="mt-0.5 shrink-0 text-success-500" />
            {{ f }}
          </li>
        </ul>
        <RouterLink
          to="/registro"
          :class="`mt-7 flex h-11 items-center justify-center rounded-lg text-sm font-medium transition ${
            plan.popular
              ? 'bg-brand-500 text-white hover:bg-brand-600'
              : 'border border-themed text-body hover:bg-gray-50 dark:hover:bg-gray-800'
          }`"
        >
          {{ t('pricing.cta') }}
        </RouterLink>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { useI18n } from 'vue-i18n'
import { usePageTitle } from '@/composables/usePageTitle'
import IconBase from '@/components/ui/IconBase.vue'

const { t, tm, rt } = useI18n()
usePageTitle(t('pricing.title'))

const PLANS = [
  { id: 'starter', popular: false },
  { id: 'pro', popular: true },
  { id: 'business', popular: false },
] as const

function features(id: string): string[] {
  const list = tm(`pricing.plans.${id}.features`) as unknown[]
  return Array.isArray(list) ? list.map((item) => rt(item as string)) : []
}
</script>
