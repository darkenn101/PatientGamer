<template>
  <nav class="navbar justify-between bg-base-300 px-4">
    <!-- Mobile menu button -->
    <button @click="handleSidebarToggle" class="btn btn-ghost lg:hidden">
      <Bars3Icon class="w-5 h-5" />
    </button>

    <!-- Logo -->
    <a class="btn btn-ghost text-lg">
      <img alt="Logo" src="/logo.svg" class="h-4 md:h-8" />
    </a>

    <!-- Right side actions -->
    <div class="flex items-center gap-4">
      <!-- Theme Selector -->
      <div class="dropdown dropdown-end">
        <button class="btn btn-ghost btn-circle">
          <Cog6ToothIcon class="w-5 h-5" />
        </button>

        <ul
          class="dropdown-content menu p-2 shadow bg-base-200 rounded-box w-52"
        >
          <li>
            <select
              class="select select-md w-full"
              v-model="selectedTheme"
              @change="changeTheme"
            >
              <option v-for="theme in themes" :key="theme" :value="theme">
                {{ theme }}
              </option>
            </select>
          </li>
        </ul>
      </div>

      <!-- Search Button -->
      <button class="btn btn-ghost btn-circle" @click="handleSearchClick">
        <MagnifyingGlassIcon class="w-5 h-5" />
      </button>
    </div>
  </nav>
</template>

<script setup>
import {
  Bars3Icon,
  Cog6ToothIcon,
  MagnifyingGlassIcon,
} from '@heroicons/vue/24/outline'
import { ref, onMounted } from 'vue'

const themes = [
  'light',
  'dark',
  'emerald',
  'cupcake',
  'bumblebee',
  'corporate',
  'synthwave',
  'retro',
  'cyberpunk',
]

const selectedTheme = ref('emerald')

const changeTheme = () => {
  if (process.client) {
    try {
      localStorage.setItem('theme', selectedTheme.value)
      if (document?.documentElement) {
        document.documentElement.setAttribute('data-theme', selectedTheme.value)
      }
    } catch (error) {
      console.error('Error setting theme:', error)
    }
  }
}

const emit = defineEmits(['toggle-search', 'toggle-sidebar'])

const handleSearchClick = () => {
  emit('toggle-search')
  // Give the DOM time to update before focusing
  setTimeout(() => {
    document.getElementById('searchInput')?.focus()
  }, 0)
}

const handleSidebarToggle = () => {
  emit('toggle-sidebar')
}

onMounted(() => {
  if (process.client) {
    try {
      const saved = localStorage.getItem('theme')
      if (saved && themes.includes(saved)) {
        selectedTheme.value = saved
        if (document?.documentElement) {
          document.documentElement.setAttribute('data-theme', saved)
        }
      }
    } catch (error) {
      console.error('Error loading theme:', error)
    }
  }
})
</script>
