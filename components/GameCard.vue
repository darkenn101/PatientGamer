<template>
  <div
    class="card bg-base-200 shadow-xl h-full hover:shadow-2xl transition-shadow duration-300"
  >
    <!-- Game Image -->
    <figure class="relative aspect-[16/9] overflow-hidden">
      <img
        :src="game.cover"
        :alt="game.name"
        class="w-full h-full object-cover"
      />
      <div class="absolute top-2 right-2 flex gap-2">
        <div
          v-if="game.metacritic"
          class="badge badge-lg"
          :class="getRatingColor(game.metacritic)"
        >
          {{ game.metacritic }}
        </div>
      </div>
    </figure>

    <div class="card-body p-4">
      <!-- Game Title -->
      <h2 class="card-title text-base sm:text-lg line-clamp-1">
        {{ game.name }}
      </h2>

      <!-- Game Details -->
      <div class="flex flex-wrap gap-2 text-sm">
        <span v-if="game.releaseDate" class="badge badge-outline">
          {{ formatDate(game.releaseDate) }}
        </span>
        <span
          v-for="genre in game.genres?.slice(0, 2)"
          :key="genre"
          class="badge badge-outline"
        >
          {{ genre }}
        </span>
      </div>

      <!-- Game Actions -->
      <div class="card-actions justify-end mt-2">
        <button
          class="btn btn-sm btn-primary"
          @click="$emit('add-to-collection', game)"
        >
          Add to Collection
        </button>
      </div>
    </div>
  </div>
</template>

<script setup>
const props = defineProps({
  game: {
    type: Object,
    required: true,
  },
})

const formatDate = (date) => {
  return new Date(date).toLocaleDateString('en-US', {
    year: 'numeric',
    month: 'short',
  })
}

const getRatingColor = (rating) => {
  if (rating >= 85) return 'badge-success'
  if (rating >= 70) return 'badge-warning'
  return 'badge-error'
}
</script>
