import { defineStore } from 'pinia'
import { ref } from 'vue'
import { PRODUCTS, CATEGORIES, SUPPLIERS, SALES } from '@/data/mock'
import type { Product, Category, Supplier, Sale, SaleItem, PaymentMethod } from '@/data/types'

export interface CartLine {
  productId: number
  name: string
  sku: string
  price: number
  qty: number
  stock: number
  unit: string
}

const round = (n: number) => Math.round(n * 100) / 100

let prodSeq = 1000
let supSeq = 1000
let saleSeq = 9000

export const usePosStore = defineStore(
  'po-pos',
  () => {
    const products = ref<Product[]>(PRODUCTS)
    const categories = ref<Category[]>(CATEGORIES)
    const suppliers = ref<Supplier[]>(SUPPLIERS)
    const sales = ref<Sale[]>(SALES)

    // sale-in-progress (persisted)
    const cart = ref<CartLine[]>([])
    /** absolute discount applied to the whole sale */
    const discount = ref(0)
    /** the last finalized sale, kept around to render the receipt */
    const lastSale = ref<Sale | null>(null)

    // ---- cart actions ----
    function addToSale(productId: number, qty = 1) {
      const product = products.value.find((p) => p.id === productId)
      if (!product) return
      const existing = cart.value.find((l) => l.productId === productId)
      if (existing) {
        const next = Math.min(product.stock, existing.qty + qty)
        cart.value = cart.value.map((l) => (l.productId === productId ? { ...l, qty: next } : l))
      } else {
        cart.value = [
          ...cart.value,
          {
            productId,
            name: product.name,
            sku: product.sku,
            price: product.price,
            qty: Math.min(product.stock, qty) || 1,
            stock: product.stock,
            unit: product.unit,
          },
        ]
      }
    }
    function removeFromSale(productId: number) {
      cart.value = cart.value.filter((l) => l.productId !== productId)
    }
    function setQty(productId: number, qty: number) {
      cart.value = cart.value.map((l) =>
        l.productId === productId ? { ...l, qty: Math.max(1, Math.min(l.stock, qty)) } : l
      )
    }
    function setDiscount(amount: number) {
      const max = cartSubtotal()
      discount.value = Math.max(0, Math.min(max, round(amount)))
    }
    function clearSale() {
      cart.value = []
      discount.value = 0
    }
    function cartSubtotal(): number {
      return round(cart.value.reduce((sum, l) => sum + l.price * l.qty, 0))
    }
    function cartTotal(): number {
      return Math.max(0, round(cartSubtotal() - discount.value))
    }
    function cartCount(): number {
      return cart.value.reduce((sum, l) => sum + l.qty, 0)
    }

    function finalizeSale(payment: PaymentMethod, tendered: number, operator: string): Sale {
      const subtotal = cartSubtotal()
      const disc = discount.value
      const total = cartTotal()
      const items: SaleItem[] = cart.value.map((l) => ({
        productId: l.productId,
        name: l.name,
        sku: l.sku,
        price: l.price,
        qty: l.qty,
      }))
      saleSeq += 1
      const change = payment === 'cash' ? Math.max(0, round(tendered - total)) : 0
      const sale: Sale = {
        id: saleSeq,
        code: `V-${String(saleSeq).padStart(6, '0')}`,
        items,
        subtotal,
        discount: disc,
        total,
        payment,
        tendered: payment === 'cash' ? tendered : total,
        change,
        operator,
        status: 'completed',
        createdAt: new Date().toISOString(),
      }
      // decrement stock for each sold product
      products.value = products.value.map((p) => {
        const line = cart.value.find((l) => l.productId === p.id)
        return line ? { ...p, stock: Math.max(0, p.stock - line.qty) } : p
      })
      sales.value = [sale, ...sales.value]
      cart.value = []
      discount.value = 0
      lastSale.value = sale
      return sale
    }

    // ---- inventory / catalog actions ----
    function adjustStock(productId: number, delta: number) {
      products.value = products.value.map((p) =>
        p.id === productId ? { ...p, stock: Math.max(0, p.stock + delta) } : p
      )
    }
    function setStock(productId: number, value: number) {
      products.value = products.value.map((p) =>
        p.id === productId ? { ...p, stock: Math.max(0, Math.round(value)) } : p
      )
    }
    function addProduct(p: Omit<Product, 'id' | 'image'>): Product {
      const id = ++prodSeq
      const _ri = ['1567958451986-2de427a4a0be','1556742049-0cfed4f6a45d','1556742044-3c52d6e88c62','1489987707025-afc232f7ea0f','1557804506-669a67965ba0','1556742393-d75f468bfcb0','1580913428735-bd3c269d6a82','1542838132-92c53300491e','1519085360753-af0119f7cbe7','1607082348824-0a96f2a4b9da','1518458028785-8fbcd101ebb9','1521207418485-99c705420785']
      const product: Product = { ...p, id, image: `https://images.unsplash.com/photo-${_ri[id % _ri.length]}?w=200&h=200&fit=crop&q=70&auto=format` }
      products.value = [product, ...products.value]
      return product
    }
    function updateProduct(id: number, patch: Partial<Product>) {
      products.value = products.value.map((p) => (p.id === id ? { ...p, ...patch } : p))
    }

    // ---- suppliers ----
    function addSupplier(s: Omit<Supplier, 'id'>): Supplier {
      const id = ++supSeq
      const supplier: Supplier = { ...s, id }
      suppliers.value = [supplier, ...suppliers.value]
      return supplier
    }
    function updateSupplier(id: number, patch: Partial<Supplier>) {
      suppliers.value = suppliers.value.map((s) => (s.id === id ? { ...s, ...patch } : s))
    }

    function reset() {
      products.value = PRODUCTS
      categories.value = CATEGORIES
      suppliers.value = SUPPLIERS
      sales.value = SALES
      cart.value = []
      discount.value = 0
      lastSale.value = null
    }

    return {
      products,
      categories,
      suppliers,
      sales,
      cart,
      discount,
      lastSale,
      addToSale,
      removeFromSale,
      setQty,
      setDiscount,
      clearSale,
      cartSubtotal,
      cartTotal,
      cartCount,
      finalizeSale,
      adjustStock,
      setStock,
      addProduct,
      updateProduct,
      addSupplier,
      updateSupplier,
      reset,
    }
  },
  {
    persist: {
      key: 'po-pos',
      // persist domain data + the in-progress sale (cart/discount)
      pick: ['products', 'suppliers', 'sales', 'cart', 'discount'],
    },
  }
)
