<template>
  <div class="mb-8">
    <div class="py-8 flex flex-col gap-8">
      <!-- Search Box -->
      <div class="flex flex-col gap-4">
        <div class="relative w-full">
          <input
            v-model="searchQuery"
            id="searchInput"
            type="text"
            placeholder="Search games..."
            class="input input-bordered w-full pr-12 bg-black/50 border-cyan-500 text-cyan-300 placeholder-cyan-600 focus:border-pink-500 focus:ring-pink-500 transition-all duration-300"
            @keyup.enter="handleSearch"
          />
          <button
            class="btn btn-ghost btn-circle absolute right-2 top-1/2 -translate-y-1/2 text-cyan-400 hover:text-pink-500 transition-colors duration-300"
            :disabled="gamesStore.isLoading"
            @click="handleSearch"
          >
            <span
              v-if="gamesStore.isLoading"
              class="loading loading-spinner text-pink-500"
            ></span>
            <MagnifyingGlassIcon v-else class="w-5 h-5" />
          </button>
        </div>

        <button
          class="btn btn-ghost btn-sm w-full sm:w-auto self-start text-cyan-400 hover:text-pink-500 border border-cyan-500 hover:border-pink-500 transition-all duration-300"
          @click="toggleAdvancedSearch"
        >
          <component
            :is="showAdvancedSearch ? ChevronUpIcon : ChevronDownIcon"
            class="w-5 h-5"
          />
          {{ showAdvancedSearch ? 'Hide Filters' : 'Show Filters' }}
        </button>
      </div>

      <!-- Advanced Search Options -->
      <div
        v-show="showAdvancedSearch"
        class="p-8 flex flex-col gap-6 border rounded-lg bg-black/50 border-cyan-500 backdrop-blur-sm"
      >
        <div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          <!-- Platform -->
          <div class="form-control">
            <label class="label">
              <span class="label-text font-medium">Platform</span>
            </label>
            <select
              v-model="selectedPlatform"
              class="select select-bordered w-full bg-black/50 border-cyan-500 text-cyan-300 focus:border-pink-500 transition-all duration-300"
              :disabled="gamesStore.isLoading"
            >
              <option value="">All Platforms</option>
              <option
                v-for="platform in SearchPlatforms"
                :key="platform.id"
                :value="platform.name"
              >
                {{ platform.name }}
              </option>
            </select>
          </div>

          <!-- Genre -->
          <div class="form-control">
            <label class="label">
              <span class="label-text font-medium">Genre</span>
            </label>
            <select
              v-model="selectedGenre"
              class="select select-bordered w-full bg-black/50 border-cyan-500 text-cyan-300 focus:border-pink-500 transition-all duration-300"
            >
              <option value="">All Genres</option>
              <option
                v-for="genre in SearchGenres"
                :key="genre.id"
                :value="genre.name"
              >
                {{ genre.name }}
              </option>
            </select>
          </div>

          <!-- Game Modes -->
          <div class="form-control">
            <label class="label">
              <span class="label-text font-medium">Game Modes</span>
            </label>
            <select
              v-model="selectedGameMode"
              class="select select-bordered w-full bg-black/50 border-cyan-500 text-cyan-300 focus:border-pink-500 transition-all duration-300"
            >
              <option value="">All Modes</option>
              <option
                v-for="mode in SearchGameModes"
                :key="mode.id"
                :value="mode.name"
              >
                {{ mode.name }}
              </option>
            </select>
          </div>

          <!-- Player Perspectives -->
          <div class="form-control">
            <label class="label">
              <span class="label-text font-medium">Player Perspectives</span>
            </label>
            <select
              v-model="selectedPerspective"
              class="select select-bordered w-full bg-black/50 border-cyan-500 text-cyan-300 focus:border-pink-500 transition-all duration-300"
            >
              <option value="">All Perspectives</option>
              <option
                v-for="perspective in SearchPerspectives"
                :key="perspective.id"
                :value="perspective.name"
              >
                {{ perspective.name }}
              </option>
            </select>
          </div>

          <!-- Themes -->
          <div class="form-control">
            <label class="label">
              <span class="label-text font-medium">Themes</span>
            </label>
            <select
              v-model="selectedTheme"
              class="select select-bordered w-full bg-black/50 border-cyan-500 text-cyan-300 focus:border-pink-500 transition-all duration-300"
            >
              <option value="">All Themes</option>
              <option
                v-for="theme in SearchThemes"
                :key="theme.id"
                :value="theme.name"
              >
                {{ theme.name }}
              </option>
            </select>
          </div>
        </div>

        <!-- Filter Actions -->
        <div class="flex flex-col sm:flex-row gap-3 justify-end mt-4">
          <button
            class="btn btn-ghost btn-sm w-full sm:w-auto"
            @click="resetFilters"
          >
            Reset Filters
          </button>
          <button
            class="btn btn-primary btn-sm w-full sm:w-auto"
            @click="handleSearch"
          >
            Apply Filters
          </button>
        </div>
      </div>
    </div>

    <!-- Loading State -->
    <div
      v-if="loading"
      class="flex flex-col justify-center items-center mt-8 gap-3"
    >
      <div class="loading loading-spinner loading-lg text-primary"></div>
      <p v-if="loadingMessage" class="text-base-content/70">
        {{ loadingMessage }}
      </p>
    </div>

    <!-- Error Message -->
    <div v-if="searchError" class="alert alert-error shadow-lg mb-4">
      <ExclamationCircleIcon class="w-5 h-5" />
      <span>{{ searchError }}</span>
    </div>

    <!-- Search Results -->
    <div v-if="displayedGames.length > 0" class="py-8 flex flex-col gap-8">
      <div class="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-6">
        <div
          v-for="game in displayedGames"
          :key="game.id"
          class="card bg-black/70 shadow-xl hover:shadow-[0_0_15px_rgba(6,182,212,0.5)] transition-all duration-300 overflow-hidden border border-cyan-500 hover:border-pink-500 backdrop-blur-sm"
        >
          <!-- Card Content -->
          <div class="flex flex-col h-full">
            <!-- Game Cover -->
            <figure class="w-full relative">
              <img
                v-if="game.cover?.image_id"
                :src="`https://images.igdb.com/igdb/image/upload/t_1080p/${game.cover?.image_id}.jpg`"
                :alt="game.name"
                class="w-full h-full object-cover"
              />
              <div
                v-if="game.metacritic"
                class="absolute top-2 right-2 badge badge-lg"
                :class="getRatingColor(game.metacritic)"
              >
                {{ game.metacritic }}
              </div>
            </figure>

            <!-- Game Details -->
            <div class="p-4 flex flex-col flex-1">
              <div class="flex-1">
                <h2
                  class="card-title text-lg mb-2 line-clamp-1 font-michroma text-cyan-300"
                >
                  {{ game.name }}
                </h2>
                <p class="text-sm line-clamp-3 mb-4">
                  {{
                    truncate(game.summary, 15) ||
                    'No summary available for this game.'
                  }}
                </p>

                <!-- Game Info -->
                <div class="flex flex-wrap gap-2 mb-4">
                  <span
                    v-if="game.first_release_date"
                    class="badge badge-outline"
                  >
                    {{ new Date(game.first_release_date * 1000).getFullYear() }}
                  </span>
                  <span
                    v-for="genre in (game.genres || []).slice(0, 2)"
                    :key="genre.name"
                    class="badge badge-outline"
                  >
                    {{ genre.name }}
                  </span>
                </div>
              </div>

              <!-- Action Buttons -->
              <div class="flex flex-col xs:flex-row gap-2 mt-auto">
                <button
                  class="btn btn-sm flex-1 bg-black/50 border-cyan-500 text-cyan-300 hover:bg-cyan-900/50 hover:text-cyan-100 transition-all duration-300"
                  :class="{
                    'bg-pink-900/50 border-pink-500 text-pink-300':
                      game.inCollection,
                  }"
                  @click="openGameModal(game)"
                >
                  <component
                    :is="game.inCollection ? CheckIcon : PlusIcon"
                    class="w-5 h-5 shrink-0"
                  />
                  <span class="inline whitespace-normal text-center">{{
                    game.inCollection ? 'In Collection' : 'Add'
                  }}</span>
                </button>
                <button
                  class="btn btn-sm flex-1 bg-black/50 border-cyan-500 text-cyan-300 hover:bg-cyan-900/50 hover:text-cyan-100 transition-all duration-300"
                  :class="{
                    'bg-pink-900/50 border-pink-500 text-pink-300':
                      game.inWishlist,
                  }"
                  @click="addToWishlist(game.id)"
                >
                  <component
                    :is="game.inWishlist ? CheckIcon : PlusIcon"
                    class="w-5 h-5 shrink-0"
                  />
                  <span class="inline whitespace-normal text-center">{{
                    game.inWishlist ? 'In Wishlist' : 'Wishlist'
                  }}</span>
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>

      <!-- Pagination -->
      <div v-if="totalPages > 1" class="flex justify-center gap-2 mt-6">
        <button
          class="btn btn-circle btn-sm"
          :disabled="currentPage === 1"
          @click="changePage(currentPage - 1)"
        >
          <ChevronLeftIcon class="w-5 h-5" />
        </button>
        <button
          v-for="page in displayedPages"
          :key="page"
          class="btn btn-circle btn-sm bg-black/50 border-cyan-500 text-cyan-300 hover:bg-cyan-900/50 hover:text-cyan-100 transition-all duration-300"
          :class="{
            'bg-pink-900/50 border-pink-500 text-pink-300':
              page === currentPage,
          }"
          @click="changePage(page)"
        >
          {{ page }}
        </button>
        <button
          class="btn btn-circle btn-sm"
          :disabled="currentPage === totalPages"
          @click="changePage(currentPage + 1)"
        >
          <ChevronRightIcon class="w-5 h-5" />
        </button>
      </div>
    </div>

    <!-- No Results -->
    <div
      v-if="!loading && displayedGames.length === 0 && hasSearched"
      class="text-center mt-8 p-8 bg-base-200 rounded-lg"
    >
      <MagnifyingGlassIcon class="w-16 h-16 mb-4 text-base-content/50" />
      <p class="text-lg">No games found matching your search criteria.</p>
      <p class="text-sm text-base-content/70 mt-2">
        Try adjusting your filters or search terms.
      </p>
    </div>
    <!-- Add to Collection Modal -->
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
import { ref, computed, onMounted, watch } from 'vue'
import useTruncate from '@/composables/useTruncate'
import { useGamesStore } from '@/stores/games'
import {
  platforms,
  genres,
  gameModes,
  playerPerspectives,
  themes,
} from '@/utils/searchOptions.js'
import {
  MagnifyingGlassIcon,
  ChevronUpIcon,
  ChevronDownIcon,
  ExclamationCircleIcon,
  PlusIcon,
  CheckIcon,
  ChevronLeftIcon,
  ChevronRightIcon,
} from '@heroicons/vue/24/outline'

const supabase = useSupabaseClient()
const gamesStore = useGamesStore()

// Search and Filter State
const searchQuery = ref('')
const hasSearched = ref(false)
const showAdvancedSearch = ref(false)
const searchError = ref(null)

// Loading state from store
const loading = computed(() => gamesStore.isLoading)

// Method to focus search input
const focusSearch = () => {
  document.getElementById('searchInput')?.focus()
}

// Expose the focus method
defineExpose({ focusSearch })
const selectedPlatform = ref('')
const selectedGenre = ref('')
const selectedGameMode = ref('')
const selectedPerspective = ref('')
const selectedTheme = ref('')
const loadingMessage = ref('Loading...')

// Pagination
const currentPage = ref(1)
const totalResults = ref(0)
const itemsPerPage = 12
const offset = computed(() => (currentPage.value - 1) * itemsPerPage)

// Computed
const hasActiveFilters = computed(() => {
  return (
    selectedPlatform.value ||
    selectedGenre.value ||
    selectedGameMode.value ||
    selectedPerspective.value ||
    selectedTheme.value
  )
})

const totalPages = computed(() => Math.ceil(totalResults.value / itemsPerPage))

const displayedPages = computed(() => {
  const pages = []
  const maxVisiblePages = 5
  let start = Math.max(1, currentPage.value - Math.floor(maxVisiblePages / 2))
  let end = Math.min(totalPages.value, start + maxVisiblePages - 1)

  if (end - start + 1 < maxVisiblePages) {
    start = Math.max(1, end - maxVisiblePages + 1)
  }

  for (let i = start; i <= end; i++) {
    pages.push(i)
  }
  return pages
})

// Initialize
onMounted(() => {
  fetchGameStatus()
  fetchPopularGames()
})

// Computed properties for dynamically updated data
const SearchPlatforms = computed(() => platforms)
const SearchGenres = computed(() => genres)
const SearchGameModes = computed(() => gameModes)
const SearchPerspectives = computed(() => playerPerspectives)
const SearchThemes = computed(() => themes)

const searchResults = ref([])
const popularGames = ref([])

// Toggle advanced search
const toggleAdvancedSearch = () => {
  showAdvancedSearch.value = !showAdvancedSearch.value
}

// Pagination
// Methods
const handleSearch = async () => {
  if (!searchQuery.value && !hasActiveFilters.value) {
    searchError.value = 'Please enter a search query or select filters'
    return
  }

  hasSearched.value = true

  try {
    await gamesStore.searchGames({
      query: searchQuery.value.trim(),
      platform: selectedPlatform.value,
      genre: selectedGenre.value,
      gameMode: selectedGameMode.value,
      perspective: selectedPerspective.value,
      theme: selectedTheme.value,
      limit: itemsPerPage,
      offset: offset.value,
    })

    if (gamesStore.getSearchResults.length === 0) {
      searchError.value = 'No games found matching your search'
      return
    }

    totalResults.value = gamesStore.getSearchResults.length
    await fetchGameStatus()
  } catch (error) {
    searchError.value = 'An error occurred while searching'
    console.error('Search error:', error)
  }
}

const displayedGames = computed(() =>
  gamesStore.getSearchResults.length
    ? gamesStore.getSearchResults
    : gamesStore.getPopularGames
)

const fetchPopularGames = async () => {
  try {
    await gamesStore.fetchPopularGames()
    await fetchGameStatus()
  } catch (error) {
    console.error('Error fetching popular games:', error)
    searchError.value = 'Failed to load popular games'
  }
}

const addToCollection = async (formData) => {
  const { igdbId, platforms, rating, progress, gameData } = formData
  searchError.value = null

  try {
    const { data, error: userError } = await supabase.auth.getUser()
    const user = data?.user

    if (userError || !user?.id) {
      searchError.value = 'Please sign in to add games to your collection'
      return
    }

    const userId = user.id

    const { data: existingInCollection } = await supabase
      .from('collections')
      .select('id')
      .eq('user_id', userId)
      .eq('igdb_id', igdbId)
      .maybeSingle()

    if (existingInCollection) {
      searchError.value = 'This game is already in your collection'
      return
    }

    const hltbData = await fetchHowLongToBeat(gameData.name)

    const { error: insertError } = await supabase.from('collections').insert([
      {
        user_id: userId,
        igdb_id: igdbId,
        platforms,
        rating,
        data: gameData,
        progress,
        how_long_to_beat: hltbData,
      },
    ])

    if (insertError) {
      searchError.value = 'Failed to add game to collection'
      console.error('Error adding game to collection:', insertError.message)
    } else {
      await fetchGameStatus()
      closeModal()
    }
  } catch (err) {
    searchError.value = 'An unexpected error occurred'
    console.error('Unexpected error:', err)
  }
}

const addToWishlist = async (igdbId) => {
  searchError.value = null

  try {
    const { data, error: userError } = await supabase.auth.getUser()
    const user = data?.user

    if (userError || !user?.id) {
      searchError.value = 'Please sign in to add games to your wishlist'
      return
    }

    const userId = user.id

    const { data: existingInCollection } = await supabase
      .from('collections')
      .select('id')
      .eq('user_id', userId)
      .eq('igdb_id', igdbId)
      .maybeSingle()

    if (existingInCollection) {
      searchError.value = 'Game is already in your collection'
      return
    }

    const { data: existingInWishlist } = await supabase
      .from('wishlists')
      .select('id')
      .eq('user_id', userId)
      .eq('igdb_id', igdbId)
      .maybeSingle()

    if (existingInWishlist) {
      searchError.value = 'Game is already in your wishlist'
      return
    }

    const { error: insertError } = await supabase.from('wishlists').insert([
      {
        user_id: userId,
        igdb_id: igdbId,
      },
    ])

    if (insertError) {
      searchError.value = 'Failed to add game to wishlist'
      console.error('Error adding to wishlist:', insertError.message)
    } else {
      await fetchGameStatus()
    }
  } catch (err) {
    searchError.value = 'An unexpected error occurred'
    console.error('Unexpected error:', err)
  }
}

const fetchGameStatus = async () => {
  try {
    const { data, error } = await supabase.auth.getUser()

    if (error) {
      console.error('Error fetching user:', error.message)
      return
    }

    const user = data?.user

    if (!user || !user.id) {
      console.error('User not authenticated or user ID is missing')
      return
    }

    const userId = user.id
    const gameIds = displayedGames.value.map((game) => game.id)

    const { data: collectionData, error: collectionError } = await supabase
      .from('collections')
      .select('igdb_id')
      .eq('user_id', userId)
      .in('igdb_id', gameIds)

    if (collectionError) {
      console.error('Error fetching collection data:', collectionError.message)
      return
    }

    const { data: wishlistData, error: wishlistError } = await supabase
      .from('wishlists')
      .select('igdb_id')
      .eq('user_id', userId)
      .in('igdb_id', gameIds)

    if (wishlistError) {
      console.error('Error fetching wishlist data:', wishlistError.message)
      return
    }

    displayedGames.value.forEach((game) => {
      game.inCollection = collectionData?.some(
        (item) => item.igdb_id === game.id
      )
      game.inWishlist = wishlistData?.some((item) => item.igdb_id === game.id)
    })
  } catch (err) {
    console.error('Unexpected error in fetchGameStatus:', err)
  }
}

const fetchHowLongToBeat = async (gameName) => {
  if (!gameName) return null
  try {
    const response = await fetch('/api/scrapeHowLongToBeat', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ gameName }),
    })
    if (response.ok) {
      return await response.json()
    }
    return null
  } catch (error) {
    console.error('Error fetching HLTB data:', error)
    return null
  }
}

// Utility functions
const showModal = ref(false)
const selectedGame = ref(null)

const openGameModal = (game) => {
  selectedGame.value = game
  showModal.value = true
}

const closeModal = () => {
  showModal.value = false
  selectedGame.value = null
}

const changePage = (page) => {
  if (page < 1 || page > totalPages.value) return
  currentPage.value = page
  handleSearch()
}

const resetFilters = () => {
  selectedPlatform.value = ''
  selectedGenre.value = ''
  selectedGameMode.value = ''
  selectedPerspective.value = ''
  selectedTheme.value = ''
  currentPage.value = 1
  searchQuery.value = ''
  searchError.value = null
  handleSearch()
}

const getRatingColor = (rating) => {
  if (rating >= 85) return 'badge-success'
  if (rating >= 70) return 'badge-warning'
  return 'badge-error'
}

const { truncate } = useTruncate()
</script>

<style scoped>
.card {
  position: relative;
}

.card::before {
  content: '';
  position: absolute;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  border-radius: inherit;
  pointer-events: none;
  background: linear-gradient(
    45deg,
    rgba(6, 182, 212, 0.1),
    rgba(236, 72, 153, 0.1)
  );
  opacity: 0;
  transition: opacity 0.3s ease;
}

.card:hover::before {
  opacity: 1;
}

.card-title {
  text-shadow: 0 0 10px rgba(6, 182, 212, 0.5);
}

input::placeholder,
select::placeholder {
  color: rgba(6, 182, 212, 0.4);
}

.loading-spinner {
  box-shadow: 0 0 15px rgba(236, 72, 153, 0.5);
}
</style>
