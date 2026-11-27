<template>
  <div>
    <PageHeader :title="t('dashboard.title')" :subtitle="t('dashboard.subtitle')">
      <template #action>
        <RouterLink
          to="/app/pdv"
          class="flex h-11 items-center gap-2 rounded-lg bg-brand-500 px-5 text-sm font-medium text-white transition hover:bg-brand-600"
        >
          <IconBase name="cash-register" :size="18" />
          {{ t('appNav.pdv') }}
        </RouterLink>
      </template>
    </PageHeader>

    <div class="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
      <KpiCard :title="t('dashboard.kpi.daySales')" :value="formatCurrency(metrics.daySales, lang)" icon="banknote" accent="brand" trend="up" trend-value="12%" />
      <KpiCard :title="t('dashboard.kpi.avgTicket')" :value="formatCurrency(metrics.avgTicket, lang)" icon="receipt" accent="success" trend="up" trend-value="4%" />
      <KpiCard :title="t('dashboard.kpi.saleCount')" :value="formatNumber(metrics.saleCount, lang)" icon="cart" accent="info" />
      <KpiCard :title="t('dashboard.kpi.itemsSold')" :value="formatNumber(metrics.itemsSold, lang)" icon="box" accent="warning" />
    </div>

    <div class="mt-6 grid gap-6 lg:grid-cols-3">
      <div class="surface-card rounded-2xl border p-5 lg:col-span-2">
        <div class="mb-4 flex items-center justify-between">
          <div>
            <h3 class="font-semibold text-heading">{{ t('dashboard.salesChart') }}</h3>
            <p class="text-xs text-muted">{{ t('dashboard.salesChartSub') }}</p>
          </div>
        </div>
        <ApexChart type="area" :series="[{ name: t('dashboard.kpi.daySales'), data: series.map((p) => p.total) }]" :options="areaOptions" :height="300" />
      </div>

      <div class="surface-card rounded-2xl border p-5">
        <div class="mb-4">
          <h3 class="font-semibold text-heading">{{ t('dashboard.bestSellers') }}</h3>
          <p class="text-xs text-muted">{{ t('dashboard.bestSellersSub') }}</p>
        </div>
        <ApexChart
          v-if="top.length > 0"
          type="bar"
          :series="[{ name: t('reports.qty'), data: top.map((b) => b.qty) }]"
          :options="barOptions"
          :height="300"
        />
        <EmptyState v-else icon="bar-chart" :title="t('common.noResults')" />
      </div>
    </div>

    <div class="mt-6 grid gap-6 lg:grid-cols-2">
      <div class="surface-card rounded-2xl border p-5">
        <div class="mb-2 flex items-center justify-between">
          <h3 class="font-semibold text-heading">{{ t('dashboard.lowStock') }}</h3>
          <RouterLink to="/app/produtos" class="text-sm font-medium text-brand-600 hover:text-brand-700">
            {{ t('dashboard.viewAll') }}
          </RouterLink>
        </div>
        <p class="mb-2 text-xs text-muted">{{ t('dashboard.lowStockSub') }}</p>
        <div v-if="low.length > 0" class="divide-y divide-themed">
          <ProductRow v-for="p in low" :key="p.id" :product="p" />
        </div>
        <EmptyState v-else icon="check-circle" :title="t('dashboard.allGood')" :description="t('dashboard.allGoodDesc')" />
      </div>

      <div class="surface-card rounded-2xl border p-5">
        <div class="mb-4 flex items-center justify-between">
          <h3 class="font-semibold text-heading">{{ t('dashboard.recentSales') }}</h3>
          <RouterLink to="/app/vendas" class="text-sm font-medium text-brand-600 hover:text-brand-700">
            {{ t('dashboard.viewAll') }}
          </RouterLink>
        </div>
        <div class="divide-y divide-themed">
          <div v-for="s in recent" :key="s.id" class="flex items-center gap-3 py-3">
            <span class="flex h-10 w-10 items-center justify-center rounded-lg bg-brand-50 text-brand-500 dark:bg-brand-500/15">
              <IconBase name="receipt" :size="18" />
            </span>
            <div class="min-w-0 flex-1">
              <p class="truncate text-sm font-medium text-heading">{{ s.code }}</p>
              <p class="text-xs text-muted">{{ formatTime(s.createdAt, lang) }} · {{ s.operator }}</p>
            </div>
            <PaymentPill :payment="s.payment" />
            <span class="w-24 text-right text-sm font-semibold text-heading">{{ formatCurrency(s.total, lang) }}</span>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { computed } from 'vue'
import { useI18n } from 'vue-i18n'
import type { ApexOptions } from 'apexcharts'
import { usePageTitle } from '@/composables/usePageTitle'
import { usePosStore } from '@/stores/pos'
import { computeMetrics, bestSellers, salesSeries, lowStock } from '@/data/query'
import { formatCurrency, formatTime, formatNumber } from '@/lib/format'
import PageHeader from '@/components/app/PageHeader.vue'
import KpiCard from '@/components/pos/KpiCard.vue'
import ProductRow from '@/components/pos/ProductRow.vue'
import ApexChart from '@/components/ui/ApexChart.vue'
import EmptyState from '@/components/ui/EmptyState.vue'
import PaymentPill from '@/components/pos/PaymentPill.vue'
import IconBase from '@/components/ui/IconBase.vue'

const { t, locale } = useI18n()
usePageTitle(t('dashboard.title'))
const lang = locale

const pos = usePosStore()

const metrics = computed(() => computeMetrics(pos.sales))
const series = computed(() => salesSeries(pos.sales, 14))
const top = computed(() => bestSellers(pos.sales, 5))
const low = computed(() => lowStock(pos.products).slice(0, 5))
const recent = computed(() => pos.sales.slice(0, 6))

const areaOptions = computed<ApexOptions>(() => ({
  chart: { sparkline: { enabled: false } },
  xaxis: {
    categories: series.value.map((p) => p.date.slice(5)),
    labels: { rotate: 0, hideOverlappingLabels: true },
    tooltip: { enabled: false },
  },
  yaxis: { labels: { formatter: (v: number) => formatCurrency(v, lang.value) } },
  fill: { type: 'gradient', gradient: { shadeIntensity: 1, opacityFrom: 0.4, opacityTo: 0.05 } },
  tooltip: { y: { formatter: (v: number) => formatCurrency(v, lang.value) } },
}))

const barOptions = computed<ApexOptions>(() => ({
  plotOptions: { bar: { horizontal: true, borderRadius: 6, barHeight: '60%' } },
  xaxis: { categories: top.value.map((b) => b.name) },
  colors: ['#465fff'],
  tooltip: { y: { formatter: (v: number) => `${formatNumber(v, lang.value)}` } },
}))
</script>
