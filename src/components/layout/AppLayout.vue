<template>
  <div class="flex h-screen overflow-hidden" style="background-color: var(--tx-body-bg)">
    <AppSidebar />

    <div
      v-if="ui.sidebarMobileOpen"
      class="fixed inset-0 z-40 bg-gray-900/50 lg:hidden"
      @click="ui.toggleSidebarMobile(false)"
    />

    <div class="relative flex flex-1 flex-col overflow-x-hidden overflow-y-auto">
      <AppHeader />
      <main class="flex-1">
        <div v-if="wide" class="h-full p-3 md:p-4">
          <slot />
        </div>
        <div v-else class="mx-auto max-w-screen-2xl p-4 md:p-6 2xl:p-10">
          <slot />
        </div>
      </main>
      <AppFooter v-if="!wide" />
    </div>

    <ToastStack />
  </div>
</template>

<script setup lang="ts">
import { computed } from 'vue'
import { useRoute } from 'vue-router'
import { useUiStore } from '@/stores/ui'
import AppSidebar from './AppSidebar.vue'
import AppHeader from './AppHeader.vue'
import AppFooter from './AppFooter.vue'
import ToastStack from '@/components/ui/ToastStack.vue'

const ui = useUiStore()
const route = useRoute()

// The PDV / point-of-sale screen uses the full width of the viewport.
const wide = computed(() => route.meta.wide === true)
</script>
