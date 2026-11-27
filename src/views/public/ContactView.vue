<template>
  <div class="mx-auto max-w-6xl px-4 py-16 sm:px-6 lg:px-8">
    <div class="text-center">
      <h1 class="text-title-md font-bold text-heading">{{ t('contact.title') }}</h1>
      <p class="mt-3 text-muted">{{ t('contact.subtitle') }}</p>
    </div>

    <div class="mt-12 grid gap-8 lg:grid-cols-3">
      <div class="space-y-4 lg:col-span-1">
        <div v-for="i in INFO" :key="i.icon" class="surface-card flex items-center gap-3 rounded-xl border p-4">
          <span class="flex h-10 w-10 items-center justify-center rounded-lg bg-brand-50 text-brand-500 dark:bg-brand-500/15">
            <IconBase :name="i.icon" :size="18" />
          </span>
          <span class="text-sm text-body">{{ i.value }}</span>
        </div>
      </div>

      <form class="surface-card space-y-4 rounded-2xl border p-6 lg:col-span-2" @submit.prevent="handleSubmit">
        <div class="grid gap-4 sm:grid-cols-2">
          <div>
            <label class="mb-1.5 block text-sm font-medium text-heading">{{ t('contact.name') }}</label>
            <input v-model="form.name" required :class="input" />
          </div>
          <div>
            <label class="mb-1.5 block text-sm font-medium text-heading">{{ t('contact.email') }}</label>
            <input v-model="form.email" required type="email" :class="input" />
          </div>
        </div>
        <div>
          <label class="mb-1.5 block text-sm font-medium text-heading">{{ t('contact.subject') }}</label>
          <input v-model="form.subject" :class="input" />
        </div>
        <div>
          <label class="mb-1.5 block text-sm font-medium text-heading">{{ t('contact.message') }}</label>
          <textarea
            v-model="form.message"
            required
            rows="5"
            class="w-full rounded-lg border border-themed bg-card-bg px-3 py-2.5 text-sm text-body outline-none focus:border-brand-300 focus-ring surface-card"
          />
        </div>
        <button
          type="submit"
          class="flex h-11 items-center justify-center gap-2 rounded-lg bg-brand-500 px-6 text-sm font-medium text-white transition hover:bg-brand-600"
        >
          <IconBase name="mail" :size="16" />
          {{ t('contact.send') }}
        </button>
      </form>
    </div>
  </div>
</template>

<script setup lang="ts">
import { reactive, computed } from 'vue'
import { useI18n } from 'vue-i18n'
import { usePageTitle } from '@/composables/usePageTitle'
import { useUiStore } from '@/stores/ui'
import IconBase from '@/components/ui/IconBase.vue'

const { t } = useI18n()
usePageTitle(t('contact.title'))
const ui = useUiStore()

const form = reactive({ name: '', email: '', subject: '', message: '' })

const input =
  'h-11 w-full rounded-lg border border-themed bg-card-bg px-3 text-sm text-body outline-none focus:border-brand-300 focus-ring surface-card'

const INFO = computed(() => [
  { icon: 'mail', value: t('contact.info.email') },
  { icon: 'phone', value: t('contact.info.phone') },
  { icon: 'map-pin', value: t('contact.info.address') },
])

function handleSubmit() {
  ui.notifySuccess(t('contact.sent'))
  form.name = ''
  form.email = ''
  form.subject = ''
  form.message = ''
}
</script>
