<template>
  <aside
    :class="[
      'transition-transform duration-300 fixed lg:sticky top-0 z-50 flex flex-col items-center h-screen overflow-y-auto space-y-4 bg-black/70 backdrop-blur-sm border-r border-cyan-500',
      'w-64 lg:w-72 py-6 px-4',
      { '-translate-x-full lg:translate-x-0': !modelValue },
    ]"
  >
    <div class="flex items-center justify-between w-full lg:justify-center">
      <h2 class="cyberpunk-heading text-lg">
        {{ userDisplayName }}
      </h2>
      <button
        @click="toggleSidebar"
        class="lg:hidden text-cyan-400 hover:text-pink-500 transition-colors"
      >
        <XMarkIcon class="w-6 h-6" />
      </button>
    </div>
    <span class="text-sm text-pink-300">{{ userEmail }}</span>

    <ul
      class="menu menu-lg w-full [&_a]:text-cyan-300 [&_a:hover]:text-cyan-100 [&_a:hover]:bg-cyan-900/20 [&_a.active]:bg-pink-900/30 [&_a.active]:text-pink-300 [&_a.active]:border-pink-500 [&_a]:border-transparent [&_a]:border"
    >
      <li>
        <NuxtLink
          to="/dashboard"
          active-class="active"
          @click="closeSidebar"
          class="transition-all duration-300"
        >
          <HomeIcon class="w-5 h-5" />
          Dashboard
        </NuxtLink>
      </li>
      <li>
        <NuxtLink to="/search" active-class="active" @click="closeSidebar">
          <MagnifyingGlassIcon class="w-5 h-5" />
          Search
        </NuxtLink>
      </li>
      <li>
        <NuxtLink to="/collection" active-class="active" @click="closeSidebar">
          <ArchiveBoxIcon class="w-5 h-5" />
          Collection
        </NuxtLink>
      </li>
      <li>
        <NuxtLink to="/backlog" active-class="active" @click="closeSidebar">
          <ClockIcon class="w-5 h-5" />
          Backlog
        </NuxtLink>
      </li>
      <li>
        <NuxtLink to="/wishlist" active-class="active" @click="closeSidebar">
          <HeartIcon class="w-5 h-5" />
          Wishlist
        </NuxtLink>
      </li>
      <!-- <li>
        <NuxtLink to="/settings" active-class="active" @click="closeSidebar">
          <i class="fa-solid fa-gear fa-fw"></i>
          Settings
        </NuxtLink>
      </li> -->
    </ul>
    <button
      @click="handleSignOut"
      class="mt-auto w-full py-2 px-4 bg-black/50 border border-pink-500 text-pink-300 rounded-lg hover:bg-pink-900/30 transition-all duration-300 flex items-center justify-center gap-2"
    >
      <ArrowRightOnRectangleIcon class="w-5 h-5" />
      Sign Out
    </button>
  </aside>
</template>

<script setup>
import { computed, onMounted } from '#imports'
import {
  XMarkIcon,
  HomeIcon,
  MagnifyingGlassIcon,
  ArchiveBoxIcon,
  ClockIcon,
  HeartIcon,
  ArrowRightOnRectangleIcon,
} from '@heroicons/vue/24/outline'
const user = useSupabaseUser()
const supabase = useSupabaseClient()

const props = defineProps({
  modelValue: {
    type: Boolean,
    default: false,
  },
})

const emit = defineEmits(['update:modelValue'])

const userDisplayName = computed(
  () =>
    user.value?.user_metadata?.full_name ||
    user.value?.email?.split('@')[0] ||
    'User'
)

const userEmail = computed(() => user.value?.email || '')

const toggleSidebar = () => {
  emit('update:modelValue', !props.modelValue)
}

const closeSidebar = () => {
  if (process.client && window?.innerWidth < 1024) {
    emit('update:modelValue', false)
  }
}

const handleSignOut = async () => {
  try {
    await supabase.auth.signOut()
    await navigateTo('/login')
  } catch (error) {
    console.error('Error signing out:', error)
  }
}

onMounted(() => {
  if (process.client) {
    try {
      const theme = localStorage.getItem('theme')
      if (theme && document?.documentElement) {
        document.documentElement.setAttribute('data-theme', theme)
      }
    } catch (error) {
      console.error('Error setting theme:', error)
    }
  }
})
</script>

<style scoped>
.menu :deep(a.active) {
  box-shadow: 0 0 15px rgba(236, 72, 153, 0.2);
}

.menu :deep(a:hover) {
  box-shadow: 0 0 15px rgba(6, 182, 212, 0.2);
}

aside {
  box-shadow: 5px 0 15px rgba(6, 182, 212, 0.1);
  background: linear-gradient(
    to right,
    rgba(0, 0, 0, 0.7),
    rgba(6, 182, 212, 0.05)
  );
}
</style>
