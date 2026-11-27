<template>
  <div>
    <PageHeader :title="t('reports.title')" :subtitle="t('reports.subtitle')" />

    <div class="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
      <KpiCard :title="t('reports.totalRevenue')" :value="formatCurrency(totalRevenue, lang)" icon="banknote" accent="brand" />
      <KpiCard :title="t('reports.totalSales')" :value="formatNumber(completed.length, lang)" icon="receipt" accent="success" />
      <KpiCard :title="t('reports.avgTicket')" :value="formatCurrency(avgTicket, lang)" icon="cart" accent="info" />
      <KpiCard :title="t('reports.itemsSold')" :value="formatNumber(itemsSold, lang)" icon="box" accent="warning" />
    </div>

    <div class="mt-6 surface-card rounded-2xl border p-5">
      <h3 class="mb-4 font-semibold text-heading">{{ t('reports.salesByDay') }}</h3>
      <ApexChart type="bar" :series="[{ name: t('reports.revenue'), data: series.map((p) => p.total) }]" :options="dayOptions" :height="320" />
    </div>

    <div class="mt-6 grid gap-6 lg:grid-cols-2">
      <div class="surface-card rounded-2xl border p-5">
        <h3 class="mb-4 font-semibold text-heading">{{ t('reports.salesByCategory') }}</h3>
        <ApexChart type="donut" :series="cats.map((c) => c.total)" :options="catOptions" :height="320" />
      </div>
      <div class="surface-card rounded-2xl border p-5">
        <h3 class="mb-4 font-semibold text-heading">{{ t('reports.salesByPayment') }}</h3>
        <ApexChart type="donut" :series="payments.map((p) => p.total)" :options="payOptions" :height="320" />
      </div>
    </div>

    <div class="mt-6 surface-card overflow-hidden rounded-2xl border">
      <h3 class="border-b border-themed p-5 font-semibold text-heading">{{ t('reports.topProducts') }}</h3>
      <table class="w-full text-left text-sm">
        <thead>
          <tr class="border-b border-themed text-muted">
            <th class="px-5 py-3 font-medium">{{ t('reports.product') }}</th>
            <th class="px-5 py-3 text-right font-medium">{{ t('reports.qty') }}</th>
            <th class="px-5 py-3 text-right font-medium">{{ t('reports.revenue') }}</th>
          </tr>
        </thead>
        <tbody>
          <tr v-for="(b, i) in top" :key="b.productId" class="border-b border-themed last:border-0">
            <td class="px-5 py-3">
              <span class="mr-2 inline-flex h-6 w-6 items-center justify-center rounded-full bg-brand-50 text-xs font-semibold text-brand-600 dark:bg-brand-500/15 dark:text-brand-400">
                {{ i + 1 }}
              </span>
              <span class="font-medium text-heading">{{ b.name }}</span>
            </td>
            <td class="px-5 py-3 text-right text-body">{{ formatNumber(b.qty, lang) }}</td>
            <td class="px-5 py-3 text-right font-semibold text-heading">{{ formatCurrency(b.revenue, lang) }}</td>
          </tr>
        </tbody>
      </table>
    </div>
  </div>
</template>

<script setup lang="ts">
import { computed } from 'vue'
import { useI18n } from 'vue-i18n'
import type { ApexOptions } from 'apexcharts'
import { usePageTitle } from '@/composables/usePageTitle'
import { usePosStore } from '@/stores/pos'
import { salesSeries, byCategory, byPayment, bestSellers } from '@/data/query'
import { formatCurrency, formatNumber } from '@/lib/format'
import PageHeader from '@/components/app/PageHeader.vue'
import KpiCard from '@/components/pos/KpiCard.vue'
import ApexChart from '@/components/ui/ApexChart.vue'

const { t, locale } = useI18n()
usePageTitle(t('reports.title'))
const lang = locale

const pos = usePosStore()

const completed = computed(() => pos.sales.filter((s) => s.status === 'completed'))
const series = computed(() => salesSeries(pos.sales, 14))
const cats = computed(() => byCategory(pos.sales, pos.products, pos.categories))
const payments = computed(() => byPayment(pos.sales))
const top = computed(() => bestSellers(pos.sales, 8))

const totalRevenue = computed(() => completed.value.reduce((s, x) => s + x.total, 0))
const itemsSold = computed(() =>
  completed.value.reduce((s, x) => s + x.items.reduce((q, i) => q + i.qty, 0), 0)
)
const avgTicket = computed(() => (completed.value.length ? totalRevenue.value / completed.value.length : 0))

const dayOptions = computed<ApexOptions>(() => ({
  chart: { stacked: false },
  xaxis: { categories: series.value.map((p) => p.date.slice(5)) },
  yaxis: { labels: { formatter: (v: number) => formatCurrency(v, lang.value) } },
  plotOptions: { bar: { borderRadius: 5, columnWidth: '55%' } },
  tooltip: { y: { formatter: (v: number) => formatCurrency(v, lang.value) } },
}))

const catOptions = computed<ApexOptions>(() => ({
  labels: cats.value.map((c) => c.category.name),
  colors: cats.value.map((c) => c.category.color),
  legend: { position: 'bottom' },
  tooltip: { y: { formatter: (v: number) => formatCurrency(v, lang.value) } },
}))

const payOptions = computed<ApexOptions>(() => ({
  labels: payments.value.map((p) => t(`payment.${p.payment}`)),
  colors: ['#12b76a', '#465fff', '#f79009'],
  legend: { position: 'bottom' },
  plotOptions: { pie: { donut: { size: '62%' } } },
  tooltip: { y: { formatter: (v: number) => formatCurrency(v, lang.value) } },
}))
</script>
