import { defineStore } from 'pinia'

export const useGamesStore = defineStore('games', {
  state: () => ({
    searchResults: [],
    popularGames: [],
    loading: false,
    error: null as string | null,
    cachedSearches: new Map(), // Cache search results
    cachedGameDetails: new Map(), // Cache individual game details
  }),

  actions: {
    async searchGames(params: {
      query?: string
      platform?: string
      genre?: string
      gameMode?: string
      perspective?: string
      theme?: string
      limit?: number
      offset?: number
    }) {
      const cacheKey = JSON.stringify(params)
      if (this.cachedSearches.has(cacheKey)) {
        this.searchResults = this.cachedSearches.get(cacheKey)
        return this.searchResults
      }

      this.loading = true
      this.error = null

      try {
        const searchParams = new URLSearchParams()
        Object.entries(params).forEach(([key, value]) => {
          if (value) searchParams.append(key, value.toString())
        })

        const response = await fetch(
          `/api/searchGames?${searchParams.toString()}`
        )
        const data = await response.json()

        if (!response.ok)
          throw new Error(data.error || 'Failed to search games')

        this.searchResults = data
        this.cachedSearches.set(cacheKey, data)
        return data
      } catch (error: unknown) {
        const errorMessage =
          error instanceof Error ? error.message : 'An unknown error occurred'
        this.error = errorMessage
        throw error
      } finally {
        this.loading = false
      }
    },

    async fetchPopularGames() {
      if (this.popularGames.length > 0) return this.popularGames

      this.loading = true
      this.error = null

      try {
        const response = await fetch('/api/popularGames')
        const data = await response.json()

        if (!response.ok)
          throw new Error(data.error || 'Failed to fetch popular games')

        this.popularGames = data
        return data
      } catch (error: unknown) {
        const errorMessage =
          error instanceof Error ? error.message : 'An unknown error occurred'
        this.error = errorMessage
        throw error
      } finally {
        this.loading = false
      }
    },

    async fetchGameDetails(gameId: number) {
      if (this.cachedGameDetails.has(gameId)) {
        return this.cachedGameDetails.get(gameId)
      }

      try {
        const response = await fetch(`/api/searchGames?ids=${gameId}`)
        const data = await response.json()

        if (!response.ok)
          throw new Error(data.error || 'Failed to fetch game details')

        if (data && data.length > 0) {
          this.cachedGameDetails.set(gameId, data[0])
          return data[0]
        }
        throw new Error('Game not found')
      } catch (error: unknown) {
        const errorMessage =
          error instanceof Error ? error.message : 'An unknown error occurred'
        this.error = errorMessage
        throw error
      }
    },

    async fetchHowLongToBeat(gameName: string) {
      try {
        const response = await fetch(
          `/api/howlongtobeat?name=${encodeURIComponent(gameName)}`
        )
        const data = await response.json()

        if (!response.ok)
          throw new Error(data.error || 'Failed to fetch HLTB data')

        return data
      } catch (error: unknown) {
        const errorMessage =
          error instanceof Error ? error.message : 'An unknown error occurred'
        this.error = errorMessage
        throw error
      }
    },

    clearCache() {
      this.cachedSearches.clear()
      this.cachedGameDetails.clear()
    },
  },

  getters: {
    isLoading: (state) => state.loading,
    getError: (state) => state.error,
    getSearchResults: (state) => state.searchResults,
    getPopularGames: (state) => state.popularGames,
  },
})
