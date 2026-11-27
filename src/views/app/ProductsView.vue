<template>
  <div>
    <PageHeader :title="t('products.title')" :subtitle="t('products.subtitle')">
      <template #action>
        <button
          type="button"
          class="flex h-11 items-center gap-2 rounded-lg bg-brand-500 px-5 text-sm font-medium text-white transition hover:bg-brand-600"
          @click="openNew"
        >
          <IconBase name="plus" :size="18" />
          {{ t('products.new') }}
        </button>
      </template>
    </PageHeader>

    <FilterBar v-model:search="query" :search-placeholder="t('common.search')">
      <FilterSelect :value="categoryId" :label="t('products.category')" @update:value="(v) => (categoryId = v)">
        <option value="">{{ t('common.all') }}</option>
        <option v-for="c in pos.categories" :key="c.id" :value="c.id">{{ c.name }}</option>
      </FilterSelect>
      <label class="flex cursor-pointer items-center gap-2 text-sm text-body">
        <input v-model="lowOnly" type="checkbox" class="h-4 w-4 rounded border-themed accent-brand-500" />
        {{ t('products.lowStockOnly') }}
      </label>
    </FilterBar>

    <DataTable v-if="filtered.length > 0" :columns="columns" :data="filtered" :page-size="10" :searchable="false" />
    <div v-else class="surface-card rounded-xl border">
      <EmptyState icon="package" :title="t('products.empty')" />
    </div>

    <!-- Create / edit modal -->
    <ModalBase :open="modalOpen" :title="editing ? t('products.edit') : t('products.new')" size="lg" @close="modalOpen = false">
      <Form :key="editing?.id ?? 'new'" :validation-schema="schema" :initial-values="initial" @submit="handleSubmit">
        <div class="space-y-4">
          <FormField name="name" :label="t('products.name')" />
          <div class="grid gap-4 sm:grid-cols-2">
            <FormField name="sku" :label="t('products.sku')" />
            <FormField name="barcode" :label="t('products.barcode')" />
          </div>
          <div class="grid gap-4 sm:grid-cols-2">
            <FormField name="categoryId" as="select" :label="t('products.category')">
              <option v-for="c in pos.categories" :key="c.id" :value="c.id">{{ c.name }}</option>
            </FormField>
            <FormField name="unit" :label="t('products.unit')" />
          </div>
          <div class="grid gap-4 sm:grid-cols-2">
            <FormField name="price" type="number" step="0.01" :label="t('products.price')" />
            <FormField name="cost" type="number" step="0.01" :label="t('products.cost')" />
          </div>
          <div class="grid gap-4 sm:grid-cols-2">
            <FormField name="stock" type="number" :label="t('products.stock')" />
            <FormField name="minStock" type="number" :label="t('products.minStock')" />
          </div>
          <div class="flex justify-end gap-2 pt-2">
            <button
              type="button"
              class="rounded-lg border border-themed px-4 py-2.5 text-sm font-medium text-body transition hover:bg-gray-50 dark:hover:bg-gray-800"
              @click="modalOpen = false"
            >
              {{ t('common.cancel') }}
            </button>
            <button type="submit" class="rounded-lg bg-brand-500 px-5 py-2.5 text-sm font-medium text-white transition hover:bg-brand-600">
              {{ t('common.save') }}
            </button>
          </div>
        </div>
      </Form>
    </ModalBase>

    <!-- Adjust stock modal -->
    <ModalBase
      :open="adjusting !== null"
      :title="t('products.adjustStock')"
      :subtitle="adjusting?.name"
      size="sm"
      @close="adjusting = null"
    >
      <p class="mb-3 text-sm text-muted">{{ t('products.adjustHint') }}</p>
      <input
        v-model="adjustValue"
        type="number"
        placeholder="0"
        class="focus-ring h-11 w-full rounded-lg border border-themed bg-transparent px-3 text-sm text-body"
      />
      <template #footer="{ close }">
        <button
          type="button"
          class="rounded-lg border border-themed px-4 py-2 text-sm font-medium text-body transition hover:bg-gray-50 dark:hover:bg-gray-800"
          @click="close"
        >
          {{ t('common.cancel') }}
        </button>
        <button type="button" class="rounded-lg bg-brand-500 px-5 py-2 text-sm font-medium text-white transition hover:bg-brand-600" @click="confirmAdjust">
          {{ t('common.confirm') }}
        </button>
      </template>
    </ModalBase>
  </div>
</template>

<script setup lang="ts">
import { ref, computed, h } from 'vue'
import { useI18n } from 'vue-i18n'
import { Form } from 'vee-validate'
import { toTypedSchema } from '@vee-validate/yup'
import * as Yup from 'yup'
import { createColumnHelper, type ColumnDef } from '@tanstack/vue-table'
import type { Product } from '@/data/types'
import { usePageTitle } from '@/composables/usePageTitle'
import { usePosStore } from '@/stores/pos'
import { useUiStore } from '@/stores/ui'
import { filterProducts, categoryName } from '@/data/query'
import { formatCurrency } from '@/lib/format'
import PageHeader from '@/components/app/PageHeader.vue'
import DataTable from '@/components/ui/DataTable.vue'
import ModalBase from '@/components/ui/ModalBase.vue'
import FilterBar from '@/components/ui/FilterBar.vue'
import FilterSelect from '@/components/ui/FilterSelect.vue'
import EmptyState from '@/components/ui/EmptyState.vue'
import StockBadge from '@/components/pos/StockBadge.vue'
import FormField from '@/components/ui/FormField.vue'
import IconBase from '@/components/ui/IconBase.vue'

interface FormValues {
  name: string
  sku: string
  barcode: string
  categoryId: number
  price: number
  cost: number
  stock: number
  minStock: number
  unit: string
}

const { t, locale } = useI18n()
usePageTitle(t('products.title'))
const lang = locale

const pos = usePosStore()
const ui = useUiStore()

const query = ref('')
const categoryId = ref('')
const lowOnly = ref(false)
const editing = ref<Product | null>(null)
const modalOpen = ref(false)
const adjusting = ref<Product | null>(null)
const adjustValue = ref('')

const filtered = computed(() =>
  filterProducts(pos.products, {
    query: query.value,
    categoryId: categoryId.value ? Number(categoryId.value) : null,
    lowStockOnly: lowOnly.value,
  })
)

const schema = toTypedSchema(
  Yup.object({
    name: Yup.string().required(),
    sku: Yup.string().required(),
    barcode: Yup.string().required(),
    price: Yup.number().min(0).required(),
    cost: Yup.number().min(0).required(),
    stock: Yup.number().min(0).integer().required(),
    minStock: Yup.number().min(0).integer().required(),
  })
)

function openNew() {
  editing.value = null
  modalOpen.value = true
}
function openEdit(p: Product) {
  editing.value = p
  modalOpen.value = true
}

function handleSubmit(values: Record<string, unknown>) {
  const v = values as unknown as FormValues
  if (editing.value) {
    pos.updateProduct(editing.value.id, { ...v, categoryId: Number(v.categoryId) })
  } else {
    pos.addProduct({ ...v, categoryId: Number(v.categoryId), active: true })
  }
  ui.notifySuccess(t('products.saved'))
  modalOpen.value = false
}

function confirmAdjust() {
  if (!adjusting.value) return
  pos.adjustStock(adjusting.value.id, Math.round(Number(adjustValue.value) || 0))
  ui.notifySuccess(t('products.stockAdjusted'))
  adjusting.value = null
  adjustValue.value = ''
}

const initial = computed<FormValues>(() =>
  editing.value
    ? {
        name: editing.value.name,
        sku: editing.value.sku,
        barcode: editing.value.barcode,
        categoryId: editing.value.categoryId,
        price: editing.value.price,
        cost: editing.value.cost,
        stock: editing.value.stock,
        minStock: editing.value.minStock,
        unit: editing.value.unit,
      }
    : { name: '', sku: '', barcode: '', categoryId: pos.categories[0]?.id ?? 1, price: 0, cost: 0, stock: 0, minStock: 0, unit: 'un' }
)

const col = createColumnHelper<Product>()

const columns = computed<ColumnDef<Product, any>[]>(() => [
  col.accessor('name', {
    header: () => t('products.name'),
    cell: (c) =>
      h('div', { class: 'flex items-center gap-3' }, [
        h('img', { src: c.row.original.image, alt: '', class: 'h-9 w-9 rounded-lg object-cover' }),
        h('div', [
          h('p', { class: 'font-medium text-heading' }, c.getValue() as string),
          h('p', { class: 'text-xs text-muted' }, `${c.row.original.sku} · ${c.row.original.barcode}`),
        ]),
      ]),
  }),
  col.accessor('categoryId', {
    header: () => t('products.category'),
    cell: (c) => h('span', { class: 'text-muted' }, categoryName(pos.categories, c.getValue() as number)),
  }),
  col.accessor('price', {
    header: () => t('products.price'),
    cell: (c) => h('span', { class: 'font-medium text-heading' }, formatCurrency(c.getValue() as number, lang.value)),
  }),
  col.accessor((r) => r, {
    id: 'stock',
    header: () => t('products.stock'),
    cell: (c) => h(StockBadge, { product: c.getValue() as Product }),
    sortingFn: (a, b) => a.original.stock - b.original.stock,
  }),
  col.display({
    id: 'actions',
    header: () => '',
    cell: (c) =>
      h('div', { class: 'flex items-center justify-end gap-1' }, [
        h(
          'button',
          {
            type: 'button',
            class:
              'flex h-8 w-8 items-center justify-center rounded-lg border border-themed text-muted transition hover:text-brand-600',
            title: t('products.adjustStock'),
            onClick: () => (adjusting.value = c.row.original),
          },
          h(IconBase, { name: 'box', size: 15 })
        ),
        h(
          'button',
          {
            type: 'button',
            class:
              'flex h-8 w-8 items-center justify-center rounded-lg border border-themed text-muted transition hover:text-brand-600',
            title: t('common.edit'),
            onClick: () => openEdit(c.row.original),
          },
          h(IconBase, { name: 'edit', size: 15 })
        ),
      ]),
  }),
])
</script>
