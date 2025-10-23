<template>
  <div class="container mx-auto px-4 py-6 sm:py-8">
    <!-- Header Section -->
    <div class="mb-8">
      <h1 class="text-2xl sm:text-3xl font-bold mb-3 cyberpunk-heading">
        Welcome to Your Dashboard!
      </h1>
      <p class="text-cyan-400/70">
        Track, manage, and discover your game collection.
      </p>
    </div>

    <!-- Quick Stats -->
    <div
      class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-8 font-michroma"
    >
      <div
        class="stat bg-black/70 rounded-lg border border-cyan-500 backdrop-blur-sm hover:border-pink-500 transition-colors duration-300 shadow-[0_0_15px_rgba(6,182,212,0.2)]"
      >
        <div class="stat-title text-cyan-400 font-michroma">Collection</div>
        <div class="stat-value cyberpunk-heading">
          {{ collectionCount }}
        </div>
        <div class="stat-desc text-cyan-300/70">Games collected</div>
      </div>
      <div
        class="stat bg-black/70 rounded-lg border border-cyan-500 backdrop-blur-sm hover:border-pink-500 transition-colors duration-300 shadow-[0_0_15px_rgba(6,182,212,0.2)]"
      >
        <div class="stat-title text-cyan-400 font-michroma">Backlog</div>
        <div
          class="stat-value text-cyan-300 drop-shadow-[0_0_10px_rgba(6,182,212,0.5)]"
        >
          {{ backlogCount }}
        </div>
        <div class="stat-desc text-cyan-300/70 font-michroma">
          Games to play
        </div>
      </div>
      <div
        class="stat bg-black/70 rounded-lg border border-cyan-500 backdrop-blur-sm hover:border-pink-500 transition-colors duration-300 shadow-[0_0_15px_rgba(6,182,212,0.2)]"
      >
        <div class="stat-title text-cyan-400">Wishlist</div>
        <div
          class="stat-value text-cyan-300 drop-shadow-[0_0_10px_rgba(6,182,212,0.5)]"
        >
          {{ wishlistCount }}
        </div>
        <div class="stat-desc text-cyan-300/70 font-michroma">Games wanted</div>
      </div>
      <div
        class="stat bg-black/70 rounded-lg border border-cyan-500 backdrop-blur-sm hover:border-pink-500 transition-colors duration-300 shadow-[0_0_15px_rgba(6,182,212,0.2)]"
      >
        <div class="stat-title text-cyan-400">Completed</div>
        <div
          class="stat-value text-cyan-300 drop-shadow-[0_0_10px_rgba(6,182,212,0.5)]"
        >
          {{ completedCount }}
        </div>
        <div class="stat-desc text-cyan-300/70">Games finished</div>
      </div>
    </div>

    <!-- Recent Activity -->
    <div class="mb-8">
      <h2
        class="text-xl font-bold mb-4 text-cyan-300 drop-shadow-[0_0_10px_rgba(6,182,212,0.5)]"
      >
        Recent Activity
      </h2>
      <div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
        <div
          v-for="(activity, index) in recentActivity"
          :key="index"
          class="card bg-black/70 backdrop-blur-sm border border-cyan-500 hover:border-pink-500 transition-colors duration-300 shadow-[0_0_15px_rgba(6,182,212,0.2)]"
        >
          <div class="card-body p-4">
            <p class="text-sm text-cyan-300/90">{{ activity.description }}</p>
            <p class="text-xs text-pink-300/70">{{ activity.timestamp }}</p>
          </div>
        </div>
      </div>

      <!-- create a todo list of things we need to work on for this app -->
      <div class="mt-8">
        <h2
          class="text-xl font-bold mb-4 text-cyan-300 drop-shadow-[0_0_10px_rgba(6,182,212,0.5)]"
        >
          Upcoming Features (To-Do List)
        </h2>
        <ul class="list-disc list-inside text-cyan-300/90">
          <li>Reduce api calls to a minimum</li>
          <li>Add recent activity to Database</li>
          <li>Add Homepage</li>
          <li>Update wishlist functionality, new cards to match</li>
          <li>Add user profiles and customization options</li>
          <li>Implement full game page.</li>
          <li>Integrate game recommendations based on collection</li>
          <li>Enhance mobile responsiveness and UI/UX</li>
          <li>Optimize performance for faster load times</li>
        </ul>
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
