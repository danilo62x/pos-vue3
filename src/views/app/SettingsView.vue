<template>
  <div>
    <PageHeader :title="t('settings.title')" :subtitle="t('settings.subtitle')" />
    <div class="surface-card rounded-2xl border p-5 md:p-6">
      <Tabs :value="tab" :tabs="tabItems" @change="(i) => (tab = i)">
        <template #default="{ active }">
          <!-- Profile -->
          <div v-if="active === 0" class="max-w-xl space-y-4">
            <h3 class="font-semibold text-heading">{{ t('settings.profile.title') }}</h3>
            <div>
              <label :class="labelCls">{{ t('settings.profile.name') }}</label>
              <input v-model="profile.name" :class="input" />
            </div>
            <div>
              <label :class="labelCls">{{ t('settings.profile.email') }}</label>
              <input v-model="profile.email" type="email" :class="input" />
            </div>
            <div>
              <label :class="labelCls">{{ t('settings.profile.role') }}</label>
              <input v-model="profile.role" :class="input" />
            </div>
            <SaveButton @click="saveProfile" />
          </div>

          <!-- Store -->
          <div v-else-if="active === 1" class="max-w-xl space-y-4">
            <h3 class="font-semibold text-heading">{{ t('settings.store.title') }}</h3>
            <div>
              <label :class="labelCls">{{ t('settings.store.name') }}</label>
              <input v-model="store.name" :class="input" />
            </div>
            <div class="grid gap-4 sm:grid-cols-2">
              <div>
                <label :class="labelCls">{{ t('settings.store.cnpj') }}</label>
                <input v-model="store.cnpj" :class="input" />
              </div>
              <div>
                <label :class="labelCls">{{ t('settings.store.phone') }}</label>
                <input v-model="store.phone" :class="input" />
              </div>
            </div>
            <div>
              <label :class="labelCls">{{ t('settings.store.address') }}</label>
              <input v-model="store.address" :class="input" />
            </div>
            <div>
              <label :class="labelCls">{{ t('settings.store.currency') }}</label>
              <select v-model="store.currency" :class="input">
                <option value="BRL">BRL — Real</option>
                <option value="USD">USD — Dollar</option>
                <option value="EUR">EUR — Euro</option>
              </select>
            </div>
            <SaveButton @click="ui.notifySuccess(t('settings.store.saved'))" />
          </div>

          <!-- Fiscal -->
          <div v-else-if="active === 2" class="max-w-xl space-y-5">
            <h3 class="font-semibold text-heading">{{ t('settings.fiscal.title') }}</h3>
            <ToggleRow :label="t('settings.fiscal.printer')" :desc="t('settings.fiscal.printerDesc')" :checked="printer" @change="(v) => (printer = v)" />
            <ToggleRow :label="t('settings.fiscal.fiscalNote')" :desc="t('settings.fiscal.fiscalNoteDesc')" :checked="fiscal" @change="(v) => (fiscal = v)" />
            <div>
              <label :class="labelCls">{{ t('settings.fiscal.footer') }}</label>
              <input v-model="footer" :class="input" />
            </div>
            <SaveButton @click="ui.notifySuccess(t('settings.saved'))" />
          </div>

          <!-- Notifications -->
          <div v-else class="max-w-xl space-y-5">
            <h3 class="font-semibold text-heading">{{ t('settings.notifications.title') }}</h3>
            <ToggleRow :label="t('settings.notifications.lowStock')" :desc="t('settings.notifications.lowStockDesc')" :checked="lowStock" @change="(v) => (lowStock = v)" />
            <ToggleRow :label="t('settings.notifications.dailySummary')" :desc="t('settings.notifications.dailySummaryDesc')" :checked="daily" @change="(v) => (daily = v)" />
            <SaveButton @click="ui.notifySuccess(t('settings.saved'))" />
          </div>
        </template>
      </Tabs>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, reactive, computed, h, type FunctionalComponent } from 'vue'
import { useI18n } from 'vue-i18n'
import { usePageTitle } from '@/composables/usePageTitle'
import { useAuthStore } from '@/stores/auth'
import { useUiStore } from '@/stores/ui'
import PageHeader from '@/components/app/PageHeader.vue'
import Tabs from '@/components/ui/Tabs.vue'
import SwitchToggle from '@/components/ui/SwitchToggle.vue'

const { t } = useI18n()
usePageTitle(t('settings.title'))

const auth = useAuthStore()
const ui = useUiStore()

const tab = ref(0)

const input = 'focus-ring h-11 w-full rounded-lg border border-themed bg-transparent px-3 text-sm text-body'
const labelCls = 'mb-1.5 block text-sm font-medium text-heading'

const tabItems = computed(() => [
  { label: t('settings.tabs.profile'), icon: 'user' },
  { label: t('settings.tabs.store'), icon: 'store' },
  { label: t('settings.tabs.fiscal'), icon: 'printer' },
  { label: t('settings.tabs.notifications'), icon: 'bell' },
])

// Profile
const profile = reactive({ name: auth.user?.name ?? '', email: auth.user?.email ?? '', role: auth.user?.role ?? '' })
function saveProfile() {
  auth.updateProfile({ name: profile.name, email: profile.email, role: profile.role })
  ui.notifySuccess(t('settings.profile.saved'))
}

// Store
const store = reactive({
  name: 'Loja Centro',
  cnpj: '12.345.678/0001-90',
  phone: '(11) 4002-8922',
  address: 'Av. Paulista, 1000',
  currency: 'BRL',
})

// Fiscal
const printer = ref(true)
const fiscal = ref(false)
const footer = ref('Obrigado pela preferência!')

// Notifications
const lowStock = ref(true)
const daily = ref(true)

const SaveButton: FunctionalComponent<{}, { click: [] }> = (_props, { emit }) =>
  h(
    'button',
    {
      type: 'button',
      class: 'rounded-lg bg-brand-500 px-5 py-2.5 text-sm font-medium text-white transition hover:bg-brand-600',
      onClick: () => emit('click'),
    },
    t('common.save')
  )

const ToggleRow: FunctionalComponent<
  { label: string; desc: string; checked: boolean },
  { change: [val: boolean] }
> = (props, { emit }) =>
  h('div', { class: 'flex items-start justify-between gap-4 rounded-xl border border-themed p-4' }, [
    h('div', [
      h('p', { class: 'text-sm font-medium text-heading' }, props.label),
      h('p', { class: 'mt-0.5 text-xs text-muted' }, props.desc),
    ]),
    h(SwitchToggle, { checked: props.checked, onChange: (v: boolean) => emit('change', v) }),
  ])
</script>
