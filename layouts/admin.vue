<template>
  <div class="flex h-screen flex-col">
    <!-- Header -->
    <header class="bg-primary text-white shadow-md">
      <LayoutHeader @toggle-sidebar="isSidebarOpen = !isSidebarOpen" />
    </header>

    <div class="flex flex-1">
      <!-- Sidebar -->
      <Transition name="slide">
        <LayoutSidebar
          v-if="isSidebarOpen || !isMobile"
          v-model="isSidebarOpen"
        />
      </Transition>

      <!-- Main Content -->
      <main class="flex-1 overflow-y-auto bg-base-100 p-6">
        <slot />
      </main>
    </div>

    <!-- Footer -->
    <LayoutFooter />
  </div>
</template>

<script setup>
import { ref, onMounted, onUnmounted } from 'vue'

const isSidebarOpen = ref(false)
const isMobile = ref(false)

const checkMobile = () => {
  isMobile.value = window.innerWidth < 1024 // lg breakpoint
  isSidebarOpen.value = !isMobile.value
}

onMounted(() => {
  checkMobile()
  window.addEventListener('resize', checkMobile)
})

onUnmounted(() => {
  window.removeEventListener('resize', checkMobile)
})
</script>

<style>
.slide-enter-active,
.slide-leave-active {
  transition: transform 0.3s ease;
}

.slide-enter-from,
.slide-leave-to {
  transform: translateX(-100%);
}
</style>
