<template>
  <div class="container mx-auto px-4 py-6">
    <!-- Header Section -->
    <div
      class="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 mb-6"
    >
      <h1 class="text-2xl sm:text-3xl font-bold cyberpunk-heading">
        My Collection
      </h1>

      <!-- Filter Controls -->
      <div class="flex flex-col sm:flex-row gap-3 w-full sm:w-auto">
        <div class="flex-1 sm:flex-none">
          <select
            v-model="selectedFilter"
            class="select bg-black/70 backdrop-blur-sm border-cyan-500 hover:border-pink-500 transition-colors duration-300 text-cyan-300 w-full sm:w-40"
          >
            <option value="all">All Games</option>
            <option value="playing">Playing</option>
            <option value="completed">Completed</option>
            <option value="backlog">Backlog</option>
            <option value="abandoned">Abandoned</option>
          </select>
        </div>
        <div class="flex-1 sm:flex-none">
          <select
            v-model="sortOrder"
            class="select bg-black/70 backdrop-blur-sm border-cyan-500 hover:border-pink-500 transition-colors duration-300 text-cyan-300 w-full sm:w-40"
          >
            <option value="name">Sort by Name</option>
            <option value="added">Sort by Added</option>
            <option value="rating">Sort by Rating</option>
          </select>
        </div>
      </div>
    </div>

    <!-- Search Bar -->
    <div class="relative mb-6">
      <input
        v-model="searchQuery"
        type="text"
        placeholder="Search in your collection..."
        class="input w-full pr-12 bg-black/70 backdrop-blur-sm border-cyan-500 hover:border-pink-500 transition-colors duration-300 text-cyan-300 placeholder:text-cyan-300/50"
      />
      <i
        class="fa-solid fa-search absolute right-4 top-1/2 -translate-y-1/2 text-cyan-400/70"
      ></i>
    </div>

    <!-- Games Grid -->
    <div class="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4 mb-6">
      <div
        v-for="game in collectionGames"
        :key="game.id"
        class="card bg-black/70 backdrop-blur-sm border border-cyan-500 hover:border-pink-500 transition-all duration-300 shadow-[0_0_15px_rgba(6,182,212,0.2)] hover:shadow-[0_0_20px_rgba(6,182,212,0.3)] overflow-hidden"
      >
        <div class="flex flex-col sm:flex-row h-full">
          <!-- Game Cover -->
          <figure
            class="w-full sm:w-1/3 aspect-[3/4] sm:aspect-auto border-b sm:border-r sm:border-b-0 border-cyan-500/30"
          >
            <img
              v-if="game.data.cover?.image_id"
              :src="`https://images.igdb.com/igdb/image/upload/t_cover_big/${game.data.cover?.image_id}.jpg`"
              alt="Game Cover"
              class="w-full h-full object-cover"
            />
          </figure>

          <!-- Game Details -->
          <div class="flex-1 p-4 flex flex-col">
            <div class="flex-1">
              <div class="flex items-start justify-between gap-2 mb-2">
                <h2
                  class="card-title text-lg text-cyan-300 drop-shadow-[0_0_5px_rgba(6,182,212,0.5)]"
                >
                  {{ game.data.name }}
                </h2>
              </div>
              <p class="text-sm line-clamp-3 mb-4 text-cyan-300/70">
                {{ game.data.summary || 'No summary available.' }}
              </p>

              <div class="flex justify-between items-start mb-2">
                <!-- Rating -->
                <div class="rating rating-sm mb-4">
                  <template v-for="n in 5" :key="n">
                    <input
                      type="radio"
                      :name="'rating-' + game.id"
                      class="mask mask-star-2 bg-pink-500"
                      :checked="game.rating === n"
                      disabled
                    />
                  </template>
                </div>

                <div class="badge border-cyan-500 bg-cyan-500/20 text-cyan-300">
                  {{ game.progress }}
                </div>
              </div>
            </div>

            <!-- Action Buttons -->
            <div class="flex flex-col sm:flex-row gap-2">
              <button
                class="btn bg-cyan-500/20 border-cyan-500 hover:bg-pink-500/20 hover:border-pink-500 text-cyan-300 hover:text-pink-300 btn-sm flex-1 transition-all duration-300"
                @click="editGame(game.id)"
              >
                <i class="fa-solid fa-pen-to-square"></i>
                Edit
              </button>
              <button
                class="btn bg-pink-900/20 border-pink-500 hover:bg-pink-500/20 text-pink-300 btn-sm flex-1 transition-all duration-300"
                @click="deleteGame(game.id)"
              >
                <i class="fa-solid fa-trash"></i>
                Delete
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>

    <!-- Empty State -->
    <div
      v-if="collectionGames.length === 0"
      class="text-center py-12 px-4 bg-black/70 backdrop-blur-sm border border-cyan-500 rounded-lg shadow-[0_0_15px_rgba(6,182,212,0.2)]"
    >
      <i class="fa-solid fa-gamepad text-4xl mb-4 text-cyan-400"></i>
      <h3
        class="text-lg font-semibold mb-2 text-cyan-300 drop-shadow-[0_0_5px_rgba(6,182,212,0.5)]"
      >
        Your collection is empty
      </h3>
      <p class="text-cyan-300/70 mb-4">
        Start adding games to build your collection!
      </p>
      <button
        class="btn bg-cyan-500/20 border-cyan-500 hover:bg-pink-500/20 hover:border-pink-500 text-cyan-300 hover:text-pink-300 transition-all duration-300"
        @click="$router.push('/dashboard')"
      >
        Browse Games
      </button>
    </div>

    <!-- Pagination -->
    <div
      class="flex flex-col sm:flex-row justify-between items-center gap-4 mt-6"
    >
      <div class="btn-group">
        <button
          class="btn btn-sm bg-black/70 backdrop-blur-sm border-cyan-500 text-cyan-300 hover:bg-cyan-500/20"
          :class="{ 'opacity-50 cursor-not-allowed': !hasPreviousPage }"
          @click="goToPage(currentPage - 1)"
        >
          <i class="fa-solid fa-chevron-left"></i>
        </button>
        <button class="btn btn-sm bg-cyan-500/20 border-cyan-500 text-cyan-300">
          Page {{ currentPage }} of {{ totalPages }}
        </button>
        <button
          class="btn btn-sm bg-black/70 backdrop-blur-sm border-cyan-500 text-cyan-300 hover:bg-cyan-500/20"
          :class="{ 'opacity-50 cursor-not-allowed': !hasNextPage }"
          @click="goToPage(currentPage + 1)"
        >
          <i class="fa-solid fa-chevron-right"></i>
        </button>
      </div>

      <div class="text-sm text-cyan-300/70">
        Showing {{ (currentPage - 1) * itemsPerPage + 1 }} -
        {{ Math.min(currentPage * itemsPerPage, totalItems) }} of
        {{ totalItems }} items
      </div>
    </div>
  </div>
  <AddToCollectionModal
    v-if="isModalOpen"
    :showModal="isModalOpen"
    :mode="modalMode"
    :selectedGame="selectedGame"
    :gameToEdit="gameBeingEdited"
    @close="isModalOpen = false"
    @submit="handleGameSubmit"
  />
</template>

<script setup>
// Page Meta
definePageMeta({
  middleware: 'auth',
  layout: 'admin',
})

// Composables
const supabase = useSupabaseClient()
const user = useSupabaseUser()
const router = useRouter()

// Reactive state
const collectionGames = ref([])
const searchQuery = ref('')
const selectedFilter = ref('all')
const sortOrder = ref('name')
const isLoading = ref(false)
const isModalOpen = ref(false)
const modalMode = ref('add')
const selectedGame = ref(null)
const gameBeingEdited = ref(null)

// Pagination
const currentPage = ref(1)
const itemsPerPage = 12
const totalItems = ref(0)
const hasPreviousPage = computed(() => currentPage.value > 1)
const hasNextPage = computed(() => currentPage.value < totalPages.value)
const totalPages = computed(() => Math.ceil(totalItems.value / itemsPerPage))

// Filtered and sorted games
const filteredGames = computed(() => {
  return collectionGames.value
    .filter((game) => {
      const matchesSearch = game.data.name
        ?.toLowerCase()
        .includes(searchQuery.value.toLowerCase())

      const matchesFilter =
        selectedFilter.value === 'all'
          ? true
          : game.progress?.toLowerCase() === selectedFilter.value

      return matchesSearch && matchesFilter
    })
    .sort((a, b) => {
      switch (sortOrder.value) {
        case 'name':
          return a.data.name.localeCompare(b.data.name)
        case 'added':
          return new Date(b.created_at) - new Date(a.created_at)
        case 'rating':
          return (b.rating || 0) - (a.rating || 0)
        default:
          return 0
      }
    })
})

// Methods
async function deleteGame(id) {
  try {
    const confirmed = window.confirm(
      'Are you sure you want to remove this game from your collection?'
    )
    if (!confirmed) return

    await supabase
      .from('collections')
      .delete()
      .eq('game_id', id)
      .eq('user_id', user.value?.id)

    await fetchCollectionGames()
  } catch (error) {
    console.error('Error deleting game:', error)
  }
}

function editGame(id) {
  const game = collectionGames.value.find((g) => g.id === id)
  if (game) {
    gameBeingEdited.value = game
    modalMode.value = 'edit'
    isModalOpen.value = true
  }
}

async function handleGameSubmit(gameData) {
  try {
    if (modalMode.value === 'edit') {
      await supabase
        .from('collections')
        .update(gameData)
        .eq('id', gameBeingEdited.value.id)
    }

    isModalOpen.value = false
    await fetchCollectionGames()
  } catch (error) {
    console.error('Error updating game:', error)
  }
}

async function fetchCollectionGames() {
  try {
    isLoading.value = true
    const { data: gameCollection, error } = await supabase
      .from('collections')
      .select('*')
      .eq('user_id', user.value?.id)
      .range(
        (currentPage.value - 1) * itemsPerPage,
        currentPage.value * itemsPerPage - 1
      )

    if (error) throw error

    const { count } = await supabase
      .from('collections')
      .select('*', { count: 'exact' })
      .eq('user_id', user.value?.id)

    totalItems.value = count || 0
    collectionGames.value = gameCollection || []
  } catch (error) {
    console.error('Error fetching collection:', error)
  } finally {
    isLoading.value = false
  }
}

function goToPage(page) {
  if (page >= 1 && page <= totalPages.value) {
    currentPage.value = page
    fetchCollectionGames()
  }
}

// Watchers
watch(
  [searchQuery, selectedFilter, sortOrder],
  () => {
    currentPage.value = 1
    fetchCollectionGames()
  },
  { debounce: 300 }
)

// Initial fetch
onMounted(() => {
  if (user.value) {
    fetchCollectionGames()
  } else {
    router.push('/login')
  }
})
</script>
