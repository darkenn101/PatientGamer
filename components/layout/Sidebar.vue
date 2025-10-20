<template>
  <aside
    :class="[
      'transition-transform duration-300 fixed lg:sticky top-0 z-50 flex flex-col items-center h-screen overflow-y-auto space-y-4 bg-base-200',
      'w-64 lg:w-72 py-6 px-4',
      { '-translate-x-full lg:translate-x-0': !modelValue },
    ]"
  >
    <div class="flex items-center justify-between w-full lg:justify-center">
      <h2 class="font-bold text-lg">{{ userDisplayName }}</h2>
      <button @click="toggleSidebar" class="lg:hidden">
        <XMarkIcon class="w-6 h-6" />
      </button>
    </div>
    <span class="text-sm text-accent">{{ userEmail }}</span>

    <ul class="menu menu-lg w-full">
      <li>
        <NuxtLink to="/dashboard" active-class="active" @click="closeSidebar">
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
      class="mt-auto w-full py-2 px-4 bg-red-500 text-white rounded-lg hover:bg-red-600 transition flex items-center justify-center gap-2"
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
