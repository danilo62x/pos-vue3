<template>
  <div>
    <PageHeader :title="t('cash.title')" :subtitle="t('cash.subtitle')">
      <template #action>
        <div v-if="isOpen" class="flex gap-2">
          <button
            type="button"
            class="flex h-11 items-center gap-2 rounded-lg border border-themed px-4 text-sm font-medium text-body transition hover:bg-gray-50 dark:hover:bg-gray-800"
            @click="moveModal = 'suprimento'"
          >
            <IconBase name="arrow-up" :size="16" />
            {{ t('cash.suprimento') }}
          </button>
          <button
            type="button"
            class="flex h-11 items-center gap-2 rounded-lg border border-themed px-4 text-sm font-medium text-body transition hover:bg-gray-50 dark:hover:bg-gray-800"
            @click="moveModal = 'sangria'"
          >
            <IconBase name="arrow-down" :size="16" />
            {{ t('cash.sangria') }}
          </button>
          <button
            type="button"
            class="flex h-11 items-center gap-2 rounded-lg bg-error-500 px-4 text-sm font-medium text-white transition hover:bg-error-600"
            @click="closeModal = true"
          >
            {{ t('cash.closeCta') }}
          </button>
        </div>
        <button
          v-else
          type="button"
          class="flex h-11 items-center gap-2 rounded-lg bg-brand-500 px-5 text-sm font-medium text-white transition hover:bg-brand-600"
          @click="openModal = true"
        >
          <IconBase name="banknote" :size="18" />
          {{ t('cash.openCta') }}
        </button>
      </template>
    </PageHeader>

    <div class="grid gap-6 lg:grid-cols-3">
      <div class="lg:col-span-2">
        <CashSessionCard />
      </div>

      <div class="surface-card rounded-2xl border p-5">
        <h3 class="mb-4 font-semibold text-heading">{{ t('cash.movements') }}</h3>
        <ul v-if="cash.session && cash.session.movements.length > 0" class="-my-2 divide-y divide-themed">
          <li v-for="m in reversedMovements" :key="m.id" class="flex items-center gap-3 py-3">
            <span
              :class="`flex h-9 w-9 items-center justify-center rounded-lg ${
                m.type === 'sangria'
                  ? 'bg-error-50 text-error-500 dark:bg-error-500/15'
                  : 'bg-success-50 text-success-600 dark:bg-success-500/15'
              }`"
            >
              <IconBase :name="MOVE_ICON[m.type]" :size="16" />
            </span>
            <div class="min-w-0 flex-1">
              <p class="text-sm font-medium text-heading">{{ t(`cash.movementType.${m.type}`) }}</p>
              <p class="text-xs text-muted">{{ formatTime(m.createdAt, lang) }}{{ m.note ? ` · ${m.note}` : '' }}</p>
            </div>
            <span :class="`text-sm font-semibold ${m.type === 'sangria' ? 'text-error-500' : 'text-success-600'}`">
              {{ m.type === 'sangria' ? '- ' : '+ ' }}{{ formatCurrency(m.amount, lang) }}
            </span>
          </li>
        </ul>
        <EmptyState v-else icon="banknote" :title="t('cash.noMovements')" />
      </div>
    </div>

    <!-- Open modal -->
    <ModalBase :open="openModal" :title="t('cash.openTitle')" size="sm" @close="openModal = false">
      <label class="mb-2 block text-sm font-medium text-heading">{{ t('cash.openingAmount') }}</label>
      <input v-model="openingAmount" type="number" :class="input" />
      <template #footer="{ close }">
        <button type="button" class="rounded-lg border border-themed px-4 py-2 text-sm font-medium text-body" @click="close">
          {{ t('common.cancel') }}
        </button>
        <button type="button" class="rounded-lg bg-brand-500 px-5 py-2 text-sm font-medium text-white" @click="doOpen">
          {{ t('cash.openCta') }}
        </button>
      </template>
    </ModalBase>

    <!-- Close modal -->
    <ModalBase :open="closeModal" :title="t('cash.closeTitle')" size="sm" @close="closeModal = false">
      <div class="mb-4 flex items-center justify-between rounded-lg bg-gray-50 px-4 py-3 text-sm dark:bg-gray-800/50">
        <span class="text-muted">{{ t('cash.expected') }}</span>
        <span class="font-semibold text-heading">{{ formatCurrency(cash.expectedCash(), lang) }}</span>
      </div>
      <label class="mb-2 block text-sm font-medium text-heading">{{ t('cash.closingAmount') }}</label>
      <input v-model="closingAmount" type="number" :class="input" />
      <template #footer="{ close }">
        <button type="button" class="rounded-lg border border-themed px-4 py-2 text-sm font-medium text-body" @click="close">
          {{ t('common.cancel') }}
        </button>
        <button type="button" class="rounded-lg bg-error-500 px-5 py-2 text-sm font-medium text-white" @click="doClose">
          {{ t('cash.closeCta') }}
        </button>
      </template>
    </ModalBase>

    <!-- Movement modal -->
    <ModalBase
      :open="moveModal !== null"
      :title="moveModal === 'sangria' ? t('cash.sangria') : t('cash.suprimento')"
      size="sm"
      @close="moveModal = null"
    >
      <div class="space-y-3">
        <div>
          <label class="mb-2 block text-sm font-medium text-heading">{{ t('cash.amount') }}</label>
          <input v-model="moveAmount" type="number" :class="input" />
        </div>
        <div>
          <label class="mb-2 block text-sm font-medium text-heading">{{ t('cash.note') }}</label>
          <input v-model="moveNote" :class="input" />
        </div>
      </div>
      <template #footer="{ close }">
        <button type="button" class="rounded-lg border border-themed px-4 py-2 text-sm font-medium text-body" @click="close">
          {{ t('common.cancel') }}
        </button>
        <button type="button" class="rounded-lg bg-brand-500 px-5 py-2 text-sm font-medium text-white" @click="doMovement">
          {{ t('common.confirm') }}
        </button>
      </template>
    </ModalBase>
  </div>
</template>

<script setup lang="ts">
import { ref, computed } from 'vue'
import { useI18n } from 'vue-i18n'
import type { CashMovementType } from '@/data/types'
import { usePageTitle } from '@/composables/usePageTitle'
import { useCashStore } from '@/stores/cash'
import { useAuthStore } from '@/stores/auth'
import { useUiStore } from '@/stores/ui'
import { formatCurrency, formatTime } from '@/lib/format'
import PageHeader from '@/components/app/PageHeader.vue'
import CashSessionCard from '@/components/pos/CashSessionCard.vue'
import ModalBase from '@/components/ui/ModalBase.vue'
import EmptyState from '@/components/ui/EmptyState.vue'
import IconBase from '@/components/ui/IconBase.vue'

const MOVE_ICON: Record<CashMovementType, string> = {
  sale: 'receipt',
  sangria: 'arrow-down',
  suprimento: 'arrow-up',
}

const { t, locale } = useI18n()
usePageTitle(t('cash.title'))
const lang = locale

const cash = useCashStore()
const auth = useAuthStore()
const ui = useUiStore()

const operator = computed(() => auth.user?.name ?? 'Operador')
const isOpen = computed(() => cash.session?.status === 'open')
const reversedMovements = computed(() => (cash.session ? [...cash.session.movements].reverse() : []))

const openModal = ref(false)
const closeModal = ref(false)
const moveModal = ref<null | Exclude<CashMovementType, 'sale'>>(null)

const openingAmount = ref('200')
const closingAmount = ref('')
const moveAmount = ref('')
const moveNote = ref('')

const input = 'focus-ring h-11 w-full rounded-lg border border-themed bg-transparent px-3 text-sm text-body'

function doOpen() {
  cash.openSession(Number(openingAmount.value) || 0, operator.value)
  ui.notifySuccess(t('cash.opened'))
  openModal.value = false
}
function doClose() {
  cash.closeSession(Number(closingAmount.value) || 0)
  ui.notifySuccess(t('cash.closed'))
  closeModal.value = false
  closingAmount.value = ''
}
function doMovement() {
  if (!moveModal.value) return
  cash.addMovement(moveModal.value, Number(moveAmount.value) || 0, moveNote.value)
  ui.notifySuccess(t('cash.movementAdded'))
  moveModal.value = null
  moveAmount.value = ''
  moveNote.value = ''
}
</script>
