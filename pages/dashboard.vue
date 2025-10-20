<template>
  <div class="container mx-auto px-4 py-6 sm:py-8">
    <!-- Header Section -->
    <div class="mb-8">
      <h1 class="text-2xl sm:text-3xl font-bold mb-3">
        Welcome to Your Dashboard!
      </h1>
      <p class="text-base-content/70">
        Track, manage, and discover your game collection.
      </p>
    </div>

    <!-- Quick Stats -->
    <div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
      <div class="stat bg-base-200 rounded-lg shadow-sm">
        <div class="stat-title">Collection</div>
        <div class="stat-value">{{ collectionCount }}</div>
        <div class="stat-desc">Games collected</div>
      </div>
      <div class="stat bg-base-200 rounded-lg shadow-sm">
        <div class="stat-title">Backlog</div>
        <div class="stat-value">{{ backlogCount }}</div>
        <div class="stat-desc">Games to play</div>
      </div>
      <div class="stat bg-base-200 rounded-lg shadow-sm">
        <div class="stat-title">Wishlist</div>
        <div class="stat-value">{{ wishlistCount }}</div>
        <div class="stat-desc">Games wanted</div>
      </div>
      <div class="stat bg-base-200 rounded-lg shadow-sm">
        <div class="stat-title">Completed</div>
        <div class="stat-value">{{ completedCount }}</div>
        <div class="stat-desc">Games finished</div>
      </div>
    </div>

    <!-- Recent Activity -->
    <div class="mb-8">
      <h2 class="text-xl font-bold mb-4">Recent Activity</h2>
      <div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
        <div
          v-for="(activity, index) in recentActivity"
          :key="index"
          class="card bg-base-200"
        >
          <div class="card-body p-4">
            <p class="text-sm">{{ activity.description }}</p>
            <p class="text-xs text-base-content/60">{{ activity.timestamp }}</p>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { onMounted, computed } from 'vue'
import { useUserGamesStore } from '@/stores/userGames'

// Page Meta
definePageMeta({
  middleware: 'auth',
  layout: 'admin',
})

// Stores
const userGamesStore = useUserGamesStore()

// Composables
const user = useSupabaseUser()
const router = useRouter()

// Stats from store
const { collectionCount, backlogCount, wishlistCount, completedCount } =
  computed(() => userGamesStore.getStats).value

// Recent Activity
const recentActivity = ref([
  {
    description: 'Added "Baldur\'s Gate 3" to collection',
    timestamp: '2 hours ago',
  },
  {
    description: 'Completed "Resident Evil 4 Remake"',
    timestamp: '1 day ago',
  },
  {
    description: 'Added "Alan Wake 2" to wishlist',
    timestamp: '2 days ago',
  },
])

// Authentication check
if (!user.value) {
  router.push('/login')
}

onMounted(async () => {
  await userGamesStore.fetchStats()
})
</script>
