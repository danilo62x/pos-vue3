<template>
  <PublicLayout v-if="route.meta.layout === 'public'">
    <RouterView />
  </PublicLayout>
  <AppLayout v-else-if="route.meta.layout === 'app'">
    <RouterView />
  </AppLayout>
  <template v-else>
    <RouterView />
    <ToastStack />
  </template>
</template>

<script setup lang="ts">
import { onMounted } from 'vue'
import { useRoute } from 'vue-router'
import { useTheme } from '@/composables/useTheme'
import PublicLayout from '@/components/layout/PublicLayout.vue'
import AppLayout from '@/components/layout/AppLayout.vue'
import ToastStack from '@/components/ui/ToastStack.vue'

const route = useRoute()
const { init } = useTheme()

onMounted(() => {
  init()
})
</script>
