<template>
  <div class="grid h-full gap-3 lg:grid-cols-[1fr_400px]">
    <!-- LEFT: search + product grid -->
    <div class="flex min-h-0 flex-col gap-3">
      <ProductSearchInput @pick="(id) => pos.addToSale(id, 1)" />
      <p class="px-1 text-xs text-muted">{{ t('pdv.shortcutHint') }}</p>

      <div class="flex flex-wrap gap-2">
        <CatChip :active="categoryId === null" :label="t('common.all')" @click="categoryId = null" />
        <CatChip
          v-for="c in pos.categories"
          :key="c.id"
          :active="categoryId === c.id"
          :label="c.name"
          :color="c.color"
          @click="categoryId = c.id"
        />
      </div>

      <div class="grid flex-1 auto-rows-min grid-cols-2 gap-2 overflow-y-auto pr-1 sm:grid-cols-3 xl:grid-cols-4">
        <button
          v-for="p in grid"
          :key="p.id"
          type="button"
          :disabled="p.stock === 0"
          class="surface-card group flex flex-col overflow-hidden rounded-xl border text-left transition hover:border-brand-300 hover:shadow-theme-sm disabled:opacity-40"
          @click="pos.addToSale(p.id, 1)"
        >
          <img :src="p.image" alt="" class="aspect-square w-full object-cover" />
          <div class="flex flex-1 flex-col p-2.5">
            <p class="line-clamp-2 text-xs font-medium text-heading">{{ p.name }}</p>
            <div class="mt-auto flex items-center justify-between pt-1.5">
              <span class="text-sm font-bold text-brand-600 dark:text-brand-400">{{ formatCurrency(p.price, lang) }}</span>
              <span class="text-[10px] text-muted">{{ p.stock }} {{ p.unit }}</span>
            </div>
          </div>
        </button>
      </div>
    </div>

    <!-- RIGHT: cart / payment / receipt -->
    <div class="surface-card flex min-h-0 flex-col rounded-2xl border">
      <div v-if="receipt" class="flex h-full flex-col p-4">
        <ReceiptView :sale="receipt" @new-sale="receipt = null" />
      </div>
      <template v-else>
        <div class="flex items-center justify-between border-b border-themed px-4 py-3">
          <h2 class="flex items-center gap-2 font-semibold text-heading">
            <IconBase name="cart" :size="18" />
            {{ t('pdv.cart') }}
          </h2>
          <button
            v-if="pos.cart.length > 0"
            type="button"
            class="text-xs font-medium text-error-500 hover:text-error-600"
            @click="pos.clearSale()"
          >
            {{ t('pdv.clear') }}
          </button>
        </div>

        <div class="flex-1 overflow-y-auto px-4">
          <div v-if="pos.cart.length === 0" class="flex h-full flex-col items-center justify-center py-10 text-center">
            <span class="flex h-14 w-14 items-center justify-center rounded-2xl bg-gray-100 text-gray-400 dark:bg-gray-800">
              <IconBase name="cart" :size="26" />
            </span>
            <p class="mt-4 text-sm font-medium text-heading">{{ t('pdv.emptyCart') }}</p>
            <p class="mt-1 max-w-[16rem] text-xs text-muted">{{ t('pdv.emptyCartDesc') }}</p>
          </div>
          <template v-else>
            <CartLine
              v-for="line in pos.cart"
              :key="line.productId"
              :line="line"
              @qty="(q) => pos.setQty(line.productId, q)"
              @remove="pos.removeFromSale(line.productId)"
            />
          </template>
        </div>

        <div v-if="pos.cart.length > 0" class="space-y-3 border-t border-themed p-4">
          <div class="flex items-center justify-between text-sm">
            <span class="text-muted">{{ t('pdv.subtotal') }} · {{ count }} {{ t('pdv.items').toLowerCase() }}</span>
            <span class="font-medium text-heading">{{ formatCurrency(subtotal, lang) }}</span>
          </div>
          <div class="flex items-center justify-between gap-3">
            <label class="text-sm text-muted">{{ t('pdv.discountLabel') }}</label>
            <input
              :value="pos.discount || ''"
              type="number"
              :min="0"
              step="0.01"
              placeholder="0,00"
              class="focus-ring h-9 w-28 rounded-lg border border-themed bg-transparent px-2 text-right text-sm text-body"
              @input="pos.setDiscount(parseFloat(($event.target as HTMLInputElement).value) || 0)"
            />
          </div>

          <PaymentPanel v-if="cashOpen" :total="total" @confirm="handleFinalize" />
          <div
            v-else
            class="rounded-xl border border-dashed border-warning-300 bg-warning-50 p-4 text-center dark:bg-warning-500/10"
          >
            <p class="text-sm font-medium text-warning-700 dark:text-warning-500">{{ t('pdv.noCashSession') }}</p>
            <RouterLink
              to="/app/caixa"
              class="mt-3 inline-flex h-10 items-center gap-2 rounded-lg bg-brand-500 px-4 text-sm font-medium text-white transition hover:bg-brand-600"
            >
              <IconBase name="banknote" :size="16" />
              {{ t('pdv.openCash') }}
            </RouterLink>
          </div>
        </div>
      </template>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, computed, h, type FunctionalComponent } from 'vue'
import { useI18n } from 'vue-i18n'
import type { PaymentMethod, Sale } from '@/data/types'
import { usePageTitle } from '@/composables/usePageTitle'
import { usePosStore } from '@/stores/pos'
import { useCashStore } from '@/stores/cash'
import { useAuthStore } from '@/stores/auth'
import { useUiStore } from '@/stores/ui'
import { filterProducts } from '@/data/query'
import { formatCurrency } from '@/lib/format'
import ProductSearchInput from '@/components/pos/ProductSearchInput.vue'
import CartLine from '@/components/pos/CartLine.vue'
import PaymentPanel from '@/components/pos/PaymentPanel.vue'
import ReceiptView from '@/components/pos/ReceiptView.vue'
import IconBase from '@/components/ui/IconBase.vue'

const { t, locale } = useI18n()
usePageTitle(t('pdv.title'))
const lang = locale

const pos = usePosStore()
const cash = useCashStore()
const auth = useAuthStore()
const ui = useUiStore()

const categoryId = ref<number | null>(null)
const receipt = ref<Sale | null>(null)

const operator = computed(() => auth.user?.name ?? 'Operador')
const cashOpen = computed(() => cash.session?.status === 'open')

const subtotal = computed(() => pos.cartSubtotal())
const total = computed(() => pos.cartTotal())
const count = computed(() => pos.cartCount())

const grid = computed(() =>
  filterProducts(pos.products, { categoryId: categoryId.value }).filter((p) => p.active).slice(0, 24)
)

function handleFinalize(payment: PaymentMethod, tendered: number) {
  const sale = pos.finalizeSale(payment, tendered, operator.value)
  if (payment === 'cash') cash.recordSale(sale.total)
  receipt.value = sale
  ui.notifySuccess(t('pdv.saleCompleted'))
}

const CatChip: FunctionalComponent<
  { active: boolean; label: string; color?: string },
  { click: [] }
> = (props, { emit }) =>
  h(
    'button',
    {
      type: 'button',
      class: `inline-flex items-center gap-1.5 rounded-full border px-3 py-1.5 text-xs font-medium transition ${
        props.active
          ? 'border-brand-500 bg-brand-50 text-brand-600 dark:bg-brand-500/10 dark:text-brand-400'
          : 'border-themed text-muted hover:bg-gray-50 dark:hover:bg-gray-800'
      }`,
      onClick: () => emit('click'),
    },
    [
      props.color ? h('span', { class: 'h-2 w-2 rounded-full', style: { backgroundColor: props.color } }) : null,
      props.label,
    ]
  )
</script>
