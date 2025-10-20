<template>
  <div :class="{ 'modal-open': showModal }" class="modal">
    <div class="modal-box w-11/12 max-w-5xl p-0 sm:p-6">
      <!-- Close Button -->
      <button
        class="btn btn-ghost btn-sm btn-circle absolute right-2 top-2"
        @click="close"
      >
        <XMarkIcon class="w-5 h-5" />
      </button>

      <div class="flex flex-col sm:flex-row gap-6">
        <!-- Game Cover Image -->
        <div class="w-full sm:w-1/3 md:w-1/4">
          <div class="aspect-[6/3] w-full">
            <img
              v-if="selectedGame?.cover?.image_id"
              :src="`https://images.igdb.com/igdb/image/upload/t_cover_big/${selectedGame.cover.image_id}.jpg`"
              alt="Game Cover"
              class="w-full h-full object-cover rounded-t-lg sm:rounded-lg"
            />
          </div>
        </div>

        <!-- Game Information and Form -->
        <div class="flex-1 px-4 sm:px-0 pb-4 sm:pb-0">
          <h2 class="font-bold text-lg md:text-xl mb-4">
            {{
              mode === 'edit'
                ? `Edit: ${gameToEdit?.name}`
                : `Add: ${selectedGame?.name} to Collection`
            }}
          </h2>

          <div class="prose prose-sm mb-4">
            <p v-if="selectedGame?.summary" class="text-sm md:text-base">
              {{ truncate(selectedGame.summary, 30) }}
            </p>
            <p v-else class="text-sm md:text-base">
              No summary available for this game.
            </p>
          </div>

          <form @submit.prevent="submitForm" class="space-y-6">
            <!-- Platforms -->
            <div class="space-y-3">
              <h3 class="font-bold text-base md:text-lg">Platforms</h3>
              <div class="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-3">
                <div
                  v-for="platform in selectedGame?.platforms || []"
                  :key="platform.name"
                  class="form-control w-full"
                >
                  <label
                    class="cursor-pointer label justify-between p-3 bg-base-200 rounded-lg hover:bg-base-300 transition-colors"
                  >
                    <span class="label-text">{{ platform.name }}</span>
                    <input
                      type="checkbox"
                      class="toggle toggle-primary"
                      :value="platform.name"
                      v-model="localPlatforms"
                    />
                  </label>
                </div>
              </div>
            </div>

            <!-- DLC and Expansions -->
            <div v-if="dlcsAndExpansions.length" class="space-y-3">
              <h3 class="font-bold text-base md:text-lg">DLC and Expansions</h3>
              <div class="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div
                  v-for="item in dlcsAndExpansions"
                  :key="item.id"
                  class="flex items-center gap-3 p-2 bg-base-200 rounded-lg"
                >
                  <img
                    v-if="item.cover?.image_id"
                    :src="`https://images.igdb.com/igdb/image/upload/t_cover_big/${item.cover.image_id}.jpg`"
                    alt="DLC Cover"
                    class="w-16 h-16 object-cover rounded-lg flex-shrink-0"
                  />
                  <div class="flex-grow">
                    <label
                      class="flex items-center justify-between cursor-pointer gap-3"
                    >
                      <span class="text-sm font-medium line-clamp-2">{{
                        item.name
                      }}</span>
                      <input
                        type="checkbox"
                        class="toggle toggle-primary flex-shrink-0"
                        :value="item"
                        v-model="selectedDlcs"
                      />
                    </label>
                  </div>
                </div>
              </div>
            </div>

            <!-- Rating -->
            <div class="space-y-3">
              <h3 class="font-bold text-base md:text-lg">Rating</h3>
              <div class="rating rating-lg">
                <input
                  v-for="n in 5"
                  :key="n"
                  type="radio"
                  name="rating"
                  class="mask mask-star-2 bg-orange-400"
                  v-model="localFormData.rating"
                  :value="n"
                />
              </div>
            </div>

            <!-- Progress -->
            <div class="space-y-3">
              <h3 class="font-bold text-base md:text-lg">Progress</h3>
              <select
                v-model="localFormData.progress"
                class="select select-bordered w-full"
              >
                <option value="" disabled>Select Progress</option>
                <option value="Backlog">Backlog</option>
                <option value="Playing">Playing</option>
                <option value="Unplayed DLC">Unplayed DLC</option>
                <option value="Completed">Completed</option>
                <option value="Replay">Replay</option>
                <option value="Paused">Paused</option>
                <option value="Abandoned">Abandoned</option>
              </select>
            </div>

            <!-- Submit Buttons -->
            <div class="flex flex-col sm:flex-row gap-3 justify-end mt-6">
              <button
                type="button"
                class="btn btn-secondary w-full sm:w-auto"
                @click="close"
              >
                Cancel
              </button>
              <button type="submit" class="btn btn-primary w-full sm:w-auto">
                {{ mode === 'edit' ? 'Save Changes' : 'Add to Collection' }}
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  </div>
</template>
<script setup>
import { ref, watch, onMounted } from 'vue'
import { XMarkIcon } from '@heroicons/vue/24/outline'
import useTruncate from '@/composables/useTruncate'

const { truncate } = useTruncate()

// Props and emits
const props = defineProps({
  showModal: Boolean,
  mode: { type: String, default: 'add' },
  selectedGame: Object,
  gameToEdit: Object,
})

const emit = defineEmits(['close', 'submit'])

// Local state
const localPlatforms = ref([])
const localFormData = ref({
  rating: null,
  progress: '',
})

const dlcsAndExpansions = ref([])
const selectedDlcs = ref([])

// Methods
const fetchDlcsAndExpansions = async (ids) => {
  try {
    const response = await fetch('/api/fetchDlc', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        endpoint: 'games',
        ids,
        fields: ['id', 'name', 'cover.image_id'],
      }),
    })

    if (response.ok) {
      const data = await response.json()
      dlcsAndExpansions.value = data
    } else {
      console.error('Error fetching DLC/expansion details')
    }
  } catch (error) {
    console.error('Unexpected error:', error)
  }
}

const close = () => {
  emit('close')
  localFormData.value = { rating: null, progress: '' }
  localPlatforms.value = []
  selectedDlcs.value = []
}

const submitForm = () => {
  emit('submit', {
    igdbId: props.selectedGame?.id || null,
    platforms: localPlatforms.value,
    rating: localFormData.value?.rating,
    progress: localFormData.value?.progress,
    dlcs: selectedDlcs.value,
    gameData: props.selectedGame,
  })
  close()
}

// Watchers
watch(
  () => props.selectedGame,
  async (newGame) => {
    if (newGame?.dlcs?.length || newGame?.expansions?.length) {
      const ids = [...(newGame.dlcs || []), ...(newGame.expansions || [])]
      await fetchDlcsAndExpansions(ids)
    } else {
      dlcsAndExpansions.value = []
    }
    // Reset platforms when game changes
    localPlatforms.value = []
  },
  { immediate: true }
)

onMounted(async () => {
  if (
    props.selectedGame?.dlcs?.length ||
    props.selectedGame?.expansions?.length
  ) {
    const ids = [
      ...(props.selectedGame.dlcs || []),
      ...(props.selectedGame.expansions || []),
    ]
    await fetchDlcsAndExpansions(ids)
  }
})
</script>
