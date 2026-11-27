<template>
  <div>
    <PageHeader :title="t('suppliers.title')" :subtitle="t('suppliers.subtitle')">
      <template #action>
        <button
          type="button"
          class="flex h-11 items-center gap-2 rounded-lg bg-brand-500 px-5 text-sm font-medium text-white transition hover:bg-brand-600"
          @click="openNew"
        >
          <IconBase name="plus" :size="18" />
          {{ t('suppliers.new') }}
        </button>
      </template>
    </PageHeader>

    <DataTable v-if="pos.suppliers.length > 0" :columns="columns" :data="pos.suppliers" :page-size="10" />
    <div v-else class="surface-card rounded-xl border">
      <EmptyState icon="truck" :title="t('suppliers.empty')" />
    </div>

    <ModalBase :open="open" :title="editing ? t('suppliers.edit') : t('suppliers.new')" size="md" @close="open = false">
      <Form :key="editing?.id ?? 'new'" :validation-schema="schema" :initial-values="initial" @submit="handleSubmit">
        <div class="space-y-4">
          <FormField name="name" :label="t('suppliers.name')" />
          <div class="grid gap-4 sm:grid-cols-2">
            <FormField name="contact" :label="t('suppliers.contact')" />
            <FormField name="phone" :label="t('suppliers.phone')" />
          </div>
          <FormField name="email" type="email" :label="t('suppliers.email')" />
          <div class="grid gap-4 sm:grid-cols-2">
            <FormField name="city" :label="t('suppliers.city')" />
            <FormField name="products" type="number" :label="t('suppliers.products')" />
          </div>
          <div class="flex justify-end gap-2 pt-2">
            <button
              type="button"
              class="rounded-lg border border-themed px-4 py-2.5 text-sm font-medium text-body transition hover:bg-gray-50 dark:hover:bg-gray-800"
              @click="open = false"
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
  </div>
</template>

<script setup lang="ts">
import { ref, computed, h } from 'vue'
import { useI18n } from 'vue-i18n'
import { Form } from 'vee-validate'
import { toTypedSchema } from '@vee-validate/yup'
import * as Yup from 'yup'
import { createColumnHelper, type ColumnDef } from '@tanstack/vue-table'
import type { Supplier } from '@/data/types'
import { usePageTitle } from '@/composables/usePageTitle'
import { usePosStore } from '@/stores/pos'
import { useUiStore } from '@/stores/ui'
import PageHeader from '@/components/app/PageHeader.vue'
import DataTable from '@/components/ui/DataTable.vue'
import ModalBase from '@/components/ui/ModalBase.vue'
import EmptyState from '@/components/ui/EmptyState.vue'
import Badge from '@/components/ui/Badge.vue'
import FormField from '@/components/ui/FormField.vue'
import IconBase from '@/components/ui/IconBase.vue'

interface FormValues {
  name: string
  contact: string
  email: string
  phone: string
  city: string
  products: number
}

const { t } = useI18n()
usePageTitle(t('suppliers.title'))

const pos = usePosStore()
const ui = useUiStore()

const editing = ref<Supplier | null>(null)
const open = ref(false)

const schema = toTypedSchema(
  Yup.object({
    name: Yup.string().required(),
    contact: Yup.string().required(),
    email: Yup.string().email().required(),
    phone: Yup.string().required(),
  })
)

function openNew() {
  editing.value = null
  open.value = true
}
function openEdit(s: Supplier) {
  editing.value = s
  open.value = true
}
function handleSubmit(values: Record<string, unknown>) {
  const v = values as unknown as FormValues
  if (editing.value) pos.updateSupplier(editing.value.id, { ...v, products: Number(v.products) })
  else pos.addSupplier({ ...v, products: Number(v.products) })
  ui.notifySuccess(t('suppliers.saved'))
  open.value = false
}

const initial = computed<FormValues>(() =>
  editing.value
    ? {
        name: editing.value.name,
        contact: editing.value.contact,
        email: editing.value.email,
        phone: editing.value.phone,
        city: editing.value.city,
        products: editing.value.products,
      }
    : { name: '', contact: '', email: '', phone: '', city: '', products: 0 }
)

const col = createColumnHelper<Supplier>()

const columns = computed<ColumnDef<Supplier, any>[]>(() => [
  col.accessor('name', {
    header: () => t('suppliers.name'),
    cell: (c) =>
      h('div', { class: 'flex items-center gap-3' }, [
        h(
          'span',
          { class: 'flex h-9 w-9 items-center justify-center rounded-lg bg-brand-50 text-brand-500 dark:bg-brand-500/15' },
          h(IconBase, { name: 'truck', size: 18 })
        ),
        h('span', { class: 'font-medium text-heading' }, c.getValue() as string),
      ]),
  }),
  col.accessor('contact', { header: () => t('suppliers.contact') }),
  col.accessor('email', { header: () => t('suppliers.email'), cell: (c) => h('span', { class: 'text-muted' }, c.getValue() as string) }),
  col.accessor('phone', { header: () => t('suppliers.phone'), cell: (c) => h('span', { class: 'text-muted' }, c.getValue() as string) }),
  col.accessor('city', { header: () => t('suppliers.city'), cell: (c) => h('span', { class: 'text-muted' }, c.getValue() as string) }),
  col.accessor('products', {
    header: () => t('suppliers.products'),
    cell: (c) => h(Badge, { color: 'gray' }, () => String(c.getValue())),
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
          title: t('common.edit'),
          onClick: () => openEdit(c.row.original),
        },
        h(IconBase, { name: 'edit', size: 15 })
      ),
  }),
])
</script>
