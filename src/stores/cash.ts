import { defineStore } from 'pinia'
import { ref } from 'vue'
import { CASH_SESSION } from '@/data/mock'
import type { CashSession, CashMovement, CashMovementType } from '@/data/types'

const round = (n: number) => Math.round(n * 100) / 100
let moveSeq = 1000
let sessionSeq = 100

export const useCashStore = defineStore(
  'po-cash',
  () => {
    const session = ref<CashSession | null>(CASH_SESSION)
    /** archived (closed) sessions */
    const history = ref<CashSession[]>([])

    function openSession(openingAmount: number, operator: string) {
      if (session.value?.status === 'open') return
      session.value = {
        id: ++sessionSeq,
        openingAmount: round(openingAmount),
        openedAt: new Date().toISOString(),
        closedAt: null,
        operator,
        movements: [],
        status: 'open',
        closingAmount: null,
      }
    }
    function closeSession(closingAmount: number) {
      const s = session.value
      if (!s || s.status !== 'open') return
      const closed: CashSession = {
        ...s,
        status: 'closed',
        closedAt: new Date().toISOString(),
        closingAmount: round(closingAmount),
      }
      session.value = null
      history.value = [closed, ...history.value]
    }
    function addMovement(type: Exclude<CashMovementType, 'sale'>, amount: number, note: string) {
      const s = session.value
      if (!s || s.status !== 'open') return
      const movement: CashMovement = {
        id: ++moveSeq,
        type,
        amount: round(amount),
        note,
        createdAt: new Date().toISOString(),
      }
      session.value = { ...s, movements: [...s.movements, movement] }
    }
    /** record a completed sale's cash impact (called from the PDV finalize flow) */
    function recordSale(amount: number) {
      const s = session.value
      if (!s || s.status !== 'open') return
      const movement: CashMovement = {
        id: ++moveSeq,
        type: 'sale',
        amount: round(amount),
        note: '',
        createdAt: new Date().toISOString(),
      }
      session.value = { ...s, movements: [...s.movements, movement] }
    }

    /** expected cash in drawer = opening + suprimentos + cash sales − sangrias */
    function expectedCash(): number {
      const s = session.value
      if (!s) return 0
      return round(
        s.openingAmount +
          s.movements.reduce((sum, m) => {
            if (m.type === 'sangria') return sum - m.amount
            return sum + m.amount // sale + suprimento add
          }, 0)
      )
    }
    function totalSales(): number {
      const s = session.value
      if (!s) return 0
      return round(s.movements.filter((m) => m.type === 'sale').reduce((acc, m) => acc + m.amount, 0))
    }

    function reset() {
      session.value = CASH_SESSION
      history.value = []
    }

    return {
      session,
      history,
      openSession,
      closeSession,
      addMovement,
      recordSale,
      expectedCash,
      totalSales,
      reset,
    }
  },
  {
    persist: {
      key: 'po-cash',
    },
  }
)
