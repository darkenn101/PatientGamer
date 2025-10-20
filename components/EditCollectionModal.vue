<template>
  <div :class="{ 'modal-open': showModal }" class="modal">
    <div class="modal-box w-11/12 max-w-5xl p-0 sm:p-6">
      <div class="flex flex-col sm:flex-row gap-6">
        <!-- Game Cover Image -->
        <div class="w-full sm:w-1/3 md:w-1/4">
          <div class="aspect-[3/4] w-full">
            <img
              v-if="gameToEdit?.cover?.image_id"
              :src="`https://images.igdb.com/igdb/image/upload/t_cover_big/${gameToEdit.cover.image_id}.jpg`"
              alt="Game Cover"
              class="w-full h-full object-cover rounded-t-lg sm:rounded-lg"
            />
          </div>
        </div>

        <!-- Game Information and Form -->
        <div class="flex-1 px-4 sm:px-0 pb-4 sm:pb-0">
          <h2 class="font-bold text-lg md:text-xl mb-4">
            Edit {{ gameToEdit?.name }}
          </h2>
          <form @submit.prevent="updateGame" class="space-y-6">
            <!-- Platforms -->
            <div class="space-y-3">
              <h3 class="font-bold text-base md:text-lg">Platforms</h3>
              <div class="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-3">
                <div
                  v-for="platform in allPlatforms"
                  :key="platform"
                  class="form-control w-full"
                >
                  <label
                    class="cursor-pointer label justify-between p-3 bg-base-200 rounded-lg hover:bg-base-300 transition-colors"
                  >
                    <span class="label-text">{{ platform }}</span>
                    <input
                      type="checkbox"
                      class="toggle toggle-primary"
                      :value="platform"
                      v-model="platforms"
                    />
                  </label>
                </div>
              </div>
            </div>

            <!-- Release Date -->
            <div class="space-y-3">
              <h3 class="font-bold text-base md:text-lg">Release Date</h3>
              <input
                v-model="releaseDate"
                type="date"
                class="input input-bordered w-full"
              />
            </div>

            <!-- Notes -->
            <div class="space-y-3">
              <h3 class="font-bold text-base md:text-lg">Notes</h3>
              <textarea
                v-model="notes"
                class="textarea textarea-bordered w-full h-24 md:h-32"
                placeholder="Add your notes about the game..."
              ></textarea>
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
                  v-model="rating"
                  :value="n"
                />
              </div>
            </div>

            <!-- Submit Buttons -->
            <div class="flex flex-col sm:flex-row gap-3 justify-end mt-6">
              <button
                type="button"
                class="btn btn-secondary w-full sm:w-auto"
                @click="$emit('close')"
              >
                Cancel
              </button>
              <button type="submit" class="btn btn-primary w-full sm:w-auto">
                Save Changes
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, onMounted } from 'vue'

const props = defineProps({
  showModal: {
    type: Boolean,
    required: true,
  },
  gameToEdit: {
    type: Object,
    required: true,
  },
  allPlatforms: {
    type: Array,
    required: true,
  },
})

const emit = defineEmits(['close', 'update'])
const platforms = ref([])
const releaseDate = ref('')
const notes = ref('')
const rating = ref(0)

onMounted(() => {
  if (props.gameToEdit) {
    platforms.value = props.gameToEdit.platforms || []
    releaseDate.value = props.gameToEdit.releaseDate || ''
    notes.value = props.gameToEdit.notes || ''
    rating.value = props.gameToEdit.rating || 0
  }
})

const updateGame = () => {
  emit('update', {
    platforms: platforms.value,
    releaseDate: releaseDate.value,
    notes: notes.value,
    rating: rating.value,
  })
  emit('close')
}
</script>
