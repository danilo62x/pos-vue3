<template>
  <div>
    <PageHeader :title="t('sales.title')" :subtitle="t('sales.subtitle')" />

    <FilterBar v-model:search="query" :search-placeholder="t('common.search')">
      <FilterSelect :value="payment" :label="t('sales.filterPayment')" @update:value="(v) => (payment = v as PaymentMethod | '')">
        <option value="">{{ t('common.all') }}</option>
        <option value="cash">{{ t('payment.cash') }}</option>
        <option value="card">{{ t('payment.card') }}</option>
        <option value="pix">{{ t('payment.pix') }}</option>
      </FilterSelect>
      <FilterSelect :value="operator" :label="t('sales.filterOperator')" @update:value="(v) => (operator = v)">
        <option value="">{{ t('common.all') }}</option>
        <option v-for="o in operators" :key="o" :value="o">{{ o }}</option>
      </FilterSelect>
      <FilterSelect :value="String(days)" :label="t('sales.filterPeriod')" @update:value="(v) => (days = Number(v))">
        <option value="0">{{ t('sales.period.all') }}</option>
        <option value="1">{{ t('sales.period.today') }}</option>
        <option value="7">{{ t('sales.period.week') }}</option>
        <option value="30">{{ t('sales.period.month') }}</option>
      </FilterSelect>
    </FilterBar>

    <DataTable v-if="filtered.length > 0" :columns="columns" :data="filtered" :page-size="10" :searchable="false" />
    <div v-else class="surface-card rounded-xl border">
      <EmptyState icon="receipt" :title="t('sales.empty')" />
    </div>

    <Drawer
      :open="selected !== null"
      :title="selected?.code"
      :subtitle="selected ? formatDateTime(selected.createdAt, lang) : undefined"
      @close="selected = null"
    >
      <div v-if="selected" class="space-y-5">
        <div class="flex items-center gap-2">
          <PaymentPill :payment="selected.payment" />
          <SaleStatusPill :status="selected.status" />
          <span class="ml-auto text-xs text-muted">{{ selected.operator }}</span>
        </div>

        <div class="divide-y divide-themed rounded-xl border border-themed">
          <div v-for="it in selected.items" :key="it.productId" class="flex items-center justify-between gap-2 px-4 py-3">
            <div class="min-w-0">
              <p class="truncate text-sm font-medium text-heading">{{ it.name }}</p>
              <p class="text-xs text-muted">{{ it.qty }} × {{ formatCurrency(it.price, lang) }}</p>
            </div>
            <span class="text-sm font-semibold text-heading">{{ formatCurrency(it.price * it.qty, lang) }}</span>
          </div>
        </div>

        <div class="space-y-1.5 text-sm">
          <div class="flex justify-between text-muted">
            <span>{{ t('sales.subtotal') }}</span>
            <span class="text-body">{{ formatCurrency(selected.subtotal, lang) }}</span>
          </div>
          <div v-if="selected.discount > 0" class="flex justify-between text-muted">
            <span>{{ t('sales.discount') }}</span>
            <span class="text-body">- {{ formatCurrency(selected.discount, lang) }}</span>
          </div>
          <div class="flex justify-between pt-1 text-base font-bold text-heading">
            <span>{{ t('sales.total') }}</span>
            <span>{{ formatCurrency(selected.total, lang) }}</span>
          </div>
          <template v-if="selected.payment === 'cash'">
            <div class="flex justify-between text-muted">
              <span>{{ t('sales.tendered') }}</span>
              <span class="text-body">{{ formatCurrency(selected.tendered, lang) }}</span>
            </div>
            <div class="flex justify-between text-muted">
              <span>{{ t('sales.change') }}</span>
              <span class="text-body">{{ formatCurrency(selected.change, lang) }}</span>
            </div>
          </template>
        </div>
      </div>
    </Drawer>
  </div>
</template>

<script setup lang="ts">
import { ref, computed, h } from 'vue'
import { useI18n } from 'vue-i18n'
import { createColumnHelper, type ColumnDef } from '@tanstack/vue-table'
import type { Sale, PaymentMethod } from '@/data/types'
import { usePageTitle } from '@/composables/usePageTitle'
import { usePosStore } from '@/stores/pos'
import { filterSales } from '@/data/query'
import { formatCurrency, formatDateTime } from '@/lib/format'
import PageHeader from '@/components/app/PageHeader.vue'
import DataTable from '@/components/ui/DataTable.vue'
import Drawer from '@/components/ui/Drawer.vue'
import FilterBar from '@/components/ui/FilterBar.vue'
import FilterSelect from '@/components/ui/FilterSelect.vue'
import EmptyState from '@/components/ui/EmptyState.vue'
import SaleStatusPill from '@/components/pos/SaleStatusPill.vue'
import PaymentPill from '@/components/pos/PaymentPill.vue'
import IconBase from '@/components/ui/IconBase.vue'

const { t, locale } = useI18n()
usePageTitle(t('sales.title'))
const lang = locale

const pos = usePosStore()
const query = ref('')
const payment = ref<PaymentMethod | ''>('')
const operator = ref('')
const days = ref(0)
const selected = ref<Sale | null>(null)

const operators = computed(() => [...new Set(pos.sales.map((s) => s.operator))])

const filtered = computed(() =>
  filterSales(pos.sales, { query: query.value, payment: payment.value, operator: operator.value, days: days.value })
)

const col = createColumnHelper<Sale>()

const columns = computed<ColumnDef<Sale, any>[]>(() => [
  col.accessor('code', {
    header: () => t('sales.code'),
    cell: (c) => h('span', { class: 'font-medium text-heading' }, c.getValue() as string),
  }),
  col.accessor('createdAt', {
    header: () => t('sales.datetime'),
    cell: (c) => h('span', { class: 'text-muted' }, formatDateTime(c.getValue() as string, lang.value)),
  }),
  col.accessor('operator', { header: () => t('sales.operator') }),
  col.accessor((r) => r.items.reduce((s, i) => s + i.qty, 0), {
    id: 'items',
    header: () => t('sales.items'),
    cell: (c) => h('span', { class: 'text-muted' }, String(c.getValue())),
  }),
  col.accessor('payment', {
    header: () => t('sales.payment'),
    cell: (c) => h(PaymentPill, { payment: c.getValue() as PaymentMethod }),
  }),
  col.accessor('status', {
    header: () => t('sales.status.label'),
    cell: (c) => h(SaleStatusPill, { status: c.getValue() as Sale['status'] }),
  }),
  col.accessor('total', {
    header: () => t('sales.total'),
    cell: (c) => h('span', { class: 'font-semibold text-heading' }, formatCurrency(c.getValue() as number, lang.value)),
  }),
  col.display({
    id: 'actions',
    header: () => '',
    cell: (c) =>
      h(
        'button',
        {
          type: 'button',
          class:
            'flex h-8 w-8 items-center justify-center rounded-lg border border-themed text-muted transition hover:text-brand-600',
          'aria-label': t('sales.viewDetail'),
          onClick: () => (selected.value = c.row.original),
        },
        h(IconBase, { name: 'eye', size: 16 })
      ),
  }),
])
</script>
