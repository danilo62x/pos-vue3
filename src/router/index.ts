import { createRouter, createWebHistory } from 'vue-router'
import { useAuthStore } from '@/stores/auth'

const router = createRouter({
  history: createWebHistory(import.meta.env.BASE_URL),
  scrollBehavior() {
    return { top: 0 }
  },
  routes: [
    // Public site (navbar + footer)
    {
      path: '/',
      name: 'landing',
      component: () => import('@/views/public/LandingView.vue'),
      meta: { layout: 'public' },
    },
    {
      path: '/recursos',
      name: 'features',
      component: () => import('@/views/public/FeaturesView.vue'),
      meta: { layout: 'public' },
    },
    {
      path: '/precos',
      name: 'pricing',
      component: () => import('@/views/public/PricingView.vue'),
      meta: { layout: 'public' },
    },
    {
      path: '/sobre',
      name: 'about',
      component: () => import('@/views/public/AboutView.vue'),
      meta: { layout: 'public' },
    },
    {
      path: '/contato',
      name: 'contact',
      component: () => import('@/views/public/ContactView.vue'),
      meta: { layout: 'public' },
    },

    // Auth (blank layout)
    {
      path: '/login',
      name: 'login',
      component: () => import('@/views/public/LoginView.vue'),
      meta: { layout: 'blank' },
    },
    {
      path: '/registro',
      name: 'register',
      component: () => import('@/views/public/RegisterView.vue'),
      meta: { layout: 'blank' },
    },

    // App (guarded, sidebar layout)
    {
      path: '/app',
      name: 'dashboard',
      component: () => import('@/views/app/DashboardView.vue'),
      meta: { layout: 'app', requiresAuth: true },
    },
    {
      path: '/app/pdv',
      name: 'pdv',
      component: () => import('@/views/app/PdvView.vue'),
      meta: { layout: 'app', requiresAuth: true, wide: true },
    },
    {
      path: '/app/vendas',
      name: 'sales',
      component: () => import('@/views/app/SalesView.vue'),
      meta: { layout: 'app', requiresAuth: true },
    },
    {
      path: '/app/produtos',
      name: 'products',
      component: () => import('@/views/app/ProductsView.vue'),
      meta: { layout: 'app', requiresAuth: true },
    },
    {
      path: '/app/fornecedores',
      name: 'suppliers',
      component: () => import('@/views/app/SuppliersView.vue'),
      meta: { layout: 'app', requiresAuth: true },
    },
    {
      path: '/app/caixa',
      name: 'cash',
      component: () => import('@/views/app/CashView.vue'),
      meta: { layout: 'app', requiresAuth: true },
    },
    {
      path: '/app/relatorios',
      name: 'reports',
      component: () => import('@/views/app/ReportsView.vue'),
      meta: { layout: 'app', requiresAuth: true },
    },
    {
      path: '/app/configuracoes',
      name: 'settings',
      component: () => import('@/views/app/SettingsView.vue'),
      meta: { layout: 'app', requiresAuth: true },
    },

    {
      path: '/:pathMatch(.*)*',
      name: 'not-found',
      component: () => import('@/views/app/NotFoundView.vue'),
      meta: { layout: 'blank' },
    },
  ],
})

router.beforeEach((to, _from, next) => {
  const auth = useAuthStore()
  if (to.meta.requiresAuth && !auth.isAuthenticated) {
    next({ name: 'login', query: { redirect: to.fullPath } })
  } else {
    next()
  }
})

export default router
