<template>
  <div class="container mx-auto px-4 py-6">
    <!-- Header -->
    <div class="mb-8">
      <h1 class="text-2xl sm:text-3xl font-bold cyberpunk-heading mb-2">
        My Wishlist
      </h1>
      <p class="text-cyan-400/70">Games you're dreaming about...</p>
    </div>

    <!-- Loading State -->
    <div
      v-if="loading"
      class="bg-black/70 backdrop-blur-sm border border-cyan-500 rounded-lg p-8 text-center"
    >
      <div
        class="inline-block animate-spin rounded-full h-8 w-8 border-b-2 border-cyan-500 mb-4"
      ></div>
      <p class="text-cyan-300">Loading your wishlist...</p>
    </div>

    <!-- Empty State -->
    <div
      v-else-if="wishlistGames.length === 0"
      class="text-center py-12 px-4 bg-black/70 backdrop-blur-sm border border-cyan-500 rounded-lg shadow-[0_0_15px_rgba(6,182,212,0.2)]"
    >
      <StarIcon
        class="w-12 h-12 mb-4 text-cyan-400 drop-shadow-[0_0_10px_rgba(6,182,212,0.5)] mx-auto"
      />
      <h3
        class="text-lg font-semibold mb-2 text-cyan-300 drop-shadow-[0_0_5px_rgba(6,182,212,0.5)]"
      >
        Your wishlist is empty
      </h3>
      <p class="text-cyan-300/70 mb-4">
        Start adding games you want to play in the future!
      </p>
      <button
        class="btn bg-cyan-500/20 border-cyan-500 hover:bg-pink-500/20 hover:border-pink-500 text-cyan-300 hover:text-pink-300 transition-all duration-300"
        @click="$router.push('/search')"
      >
        <MagnifyingGlassIcon
          class="w-5 h-5 mr-2 inline-block align-text-bottom"
        />
        Discover Games
      </button>
    </div>

    <!-- Games Grid -->
    <div v-else class="grid grid-cols-2 lg:grid-cols-3 gap-6">
      <div
        v-for="game in wishlistGames"
        :key="game.id"
        class="card card-side bg-black/70 backdrop-blur-sm border border-cyan-500 hover:border-pink-500 transition-all duration-300 shadow-[0_0_15px_rgba(6,182,212,0.2)] hover:shadow-[0_0_20px_rgba(6,182,212,0.3)]"
      >
        <!-- Game Cover -->
        <figure
          class="w-[140px] sm:w-[180px] flex-shrink-0 border-r border-cyan-500/30"
        >
          <img
            v-if="game.cover?.image_id"
            :src="`https://images.igdb.com/igdb/image/upload/t_cover_big/${game.cover?.image_id}.jpg`"
            alt="Game Cover"
            class="w-full h-full object-cover"
          />
          <div
            v-else
            class="w-full h-full bg-black/50 flex items-center justify-center"
          >
            <CubeIcon class="w-10 h-10 text-cyan-500/30" />
          </div>
        </figure>

        <!-- Game Details -->
        <div class="card-body flex-1 p-4 flex flex-col justify-between">
          <div>
            <h2
              class="card-title text-lg sm:text-xl text-cyan-300 drop-shadow-[0_0_5px_rgba(6,182,212,0.5)] mb-2"
            >
              {{ game.name }}
            </h2>
            <p class="text-sm text-cyan-300/70 line-clamp-3">
              {{
                truncate(game.summary, 15) ||
                'No summary available for this game.'
              }}
            </p>
          </div>
          <div class="card-actions justify-end mt-4">
            <button
              class="btn bg-cyan-500/20 border-cyan-500 hover:bg-pink-500/20 hover:border-pink-500 text-cyan-300 hover:text-pink-300 transition-all duration-300"
              @click="openGameModal(game)"
            >
              <PlusIcon class="w-5 h-5 mr-2 inline-block align-text-bottom" />
              Add to Collection
            </button>
          </div>
        </div>
      </div>
    </div>
    <AddToCollectionModal
      v-if="showModal"
      :showModal="showModal"
      :mode="'add'"
      :selectedGame="selectedGame"
      @close="closeModal"
      @submit="addToCollection"
    />
  </div>
</template>

<script setup>
import { ref, onMounted, computed } from 'vue'
import {
  StarIcon,
  MagnifyingGlassIcon,
  PlusIcon,
  CubeIcon,
} from '@heroicons/vue/24/outline'
import useTruncate from '@/composables/useTruncate'
import { useGamesStore } from '@/stores/games'
import { useUserGamesStore } from '@/stores/userGames'
import AddToCollectionModal from '@/components/AddToCollectionModal.vue'

definePageMeta({
  layout: 'admin',
})

// Initialize stores
const gamesStore = useGamesStore()
const userGamesStore = useUserGamesStore()

// State
const showModal = ref(false)
const selectedGame = ref(null)

const { truncate } = useTruncate()

// Use computed properties to get store state
const wishlistGames = computed(() => userGamesStore.getWishlistGames)
const loading = computed(() => userGamesStore.isLoading)

const openGameModal = (game) => {
  selectedGame.value = game
  showModal.value = true
}

const closeModal = () => {
  showModal.value = false
  selectedGame.value = null
}

const addToCollection = async (formData) => {
  try {
    // Use the store action to handle moving from wishlist to collection
    await userGamesStore.moveFromWishlistToCollection({
      igdbId: formData.igdbId,
      platforms: formData.platforms,
      rating: formData.rating,
      progress: formData.progress,
      gameData: formData.gameData,
    })

    // Refresh the wishlist
    await userGamesStore.fetchWishlistGames()
    closeModal()
  } catch (err) {
    console.error('Error adding to collection:', err)
  }
}

// Use the store to fetch wishlist games on component mount
onMounted(async () => {
  await userGamesStore.fetchWishlistGames()
})
</script>

<style scoped>
/* Add any specific styles here if needed */
</style>
