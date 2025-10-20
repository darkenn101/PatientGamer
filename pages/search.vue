<template>
  <div class="container mx-auto px-4">
    <div class="mb-6">
      <h1 class="text-2xl font-bold">Game Search</h1>
      <p class="text-base-content/70">
        Search and add games to your collection
      </p>
    </div>
    <GameSearch />
  </div>
</template>

<script setup>
// Page Meta
definePageMeta({
  middleware: 'auth',
  layout: 'admin',
})
</script>
