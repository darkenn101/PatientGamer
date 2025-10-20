import { defineStore } from 'pinia'
import type { Database } from '@/types/supabase'

interface GameStats {
  collectionCount: number
  backlogCount: number
  wishlistCount: number
  completedCount: number
}

interface Activity {
  description: string
  timestamp: string
}

type Tables = Database['public']['Tables']
type CollectionInsert = Tables['collections']['Insert']
type WishlistInsert = Tables['wishlists']['Insert']

export const useUserGamesStore = defineStore('userGames', {
  state: () => ({
    stats: {
      collectionCount: 0,
      backlogCount: 0,
      wishlistCount: 0,
      completedCount: 0,
    } as GameStats,
    recentActivity: [] as Activity[],
    loading: false,
    error: null as string | null,
  }),

  actions: {
    async fetchStats() {
      const supabase = useSupabaseClient<Database>()
      const user = useSupabaseUser()

      if (!user.value) return

      this.loading = true
      this.error = null

      try {
        const { data: collection, error: collectionError } = await supabase
          .from('collections')
          .select('progress')
          .eq('user_id', user.value.id)

        if (collectionError) throw new Error(collectionError.message)

        if (collection) {
          this.stats.collectionCount = collection.length
          this.stats.backlogCount = collection.filter(
            (game) => game.progress === 'Backlog'
          ).length
          this.stats.completedCount = collection.filter(
            (game) => game.progress === 'Completed'
          ).length
        }

        const { data: wishlist, error: wishlistError } = await supabase
          .from('wishlists')
          .select('id')
          .eq('user_id', user.value.id)

        if (wishlistError) throw new Error(wishlistError.message)

        if (wishlist) {
          this.stats.wishlistCount = wishlist.length
        }
      } catch (error: unknown) {
        const errorMessage =
          error instanceof Error ? error.message : 'An unknown error occurred'
        this.error = errorMessage
        console.error('Error fetching stats:', error)
      } finally {
        this.loading = false
      }
    },

    async addToCollection(data: {
      igdbId: number
      platforms: string[]
      rating: number
      progress: string
      gameData: any
      howLongToBeat?: any
    }) {
      const supabase = useSupabaseClient()
      const user = useSupabaseUser()

      if (!user.value) throw new Error('User not authenticated')

      this.loading = true
      this.error = null

      try {
        // Check if already in collection
        const { data: existing } = await supabase
          .from('collections')
          .select('id')
          .eq('user_id', user.value.id)
          .eq('igdb_id', data.igdbId)
          .maybeSingle()

        if (existing) {
          throw new Error('Game already in collection')
        }

        const { error: insertError } = await supabase
          .from('collections')
          .insert([
            {
              user_id: user.value.id,
              igdb_id: data.igdbId,
              platforms: data.platforms,
              rating: data.rating,
              data: data.gameData,
              progress: data.progress,
              how_long_to_beat: data.howLongToBeat,
            },
          ])

        if (insertError) throw new Error(insertError.message)

        await this.fetchStats()
      } catch (error: unknown) {
        const errorMessage =
          error instanceof Error ? error.message : 'An unknown error occurred'
        this.error = errorMessage
        throw error
      } finally {
        this.loading = false
      }
    },

    async addToWishlist(igdbId: number) {
      const supabase = useSupabaseClient()
      const user = useSupabaseUser()

      if (!user.value) throw new Error('User not authenticated')

      this.loading = true
      this.error = null

      try {
        // Check if already in collection
        const { data: existingInCollection } = await supabase
          .from('collections')
          .select('id')
          .eq('user_id', user.value.id)
          .eq('igdb_id', igdbId)
          .maybeSingle()

        if (existingInCollection) {
          throw new Error('Game is already in your collection')
        }

        // Check if already in wishlist
        const { data: existingInWishlist } = await supabase
          .from('wishlists')
          .select('id')
          .eq('user_id', user.value.id)
          .eq('igdb_id', igdbId)
          .maybeSingle()

        if (existingInWishlist) {
          throw new Error('Game is already in your wishlist')
        }

        const { error: insertError } = await supabase.from('wishlists').insert([
          {
            user_id: user.value.id,
            igdb_id: igdbId,
          },
        ])

        if (insertError) throw new Error(insertError.message)

        await this.fetchStats()
      } catch (error: unknown) {
        const errorMessage =
          error instanceof Error ? error.message : 'An unknown error occurred'
        this.error = errorMessage
        throw error
      } finally {
        this.loading = false
      }
    },

    async moveFromWishlistToCollection(data: {
      igdbId: number
      platforms: string[]
      rating: number
      progress: string
      gameData: any
      howLongToBeat?: any
    }) {
      const supabase = useSupabaseClient()
      const user = useSupabaseUser()

      if (!user.value) throw new Error('User not authenticated')

      this.loading = true
      this.error = null

      try {
        await this.addToCollection(data)

        // Remove from wishlist
        const { error: deleteError } = await supabase
          .from('wishlists')
          .delete()
          .eq('user_id', user.value.id)
          .eq('igdb_id', data.igdbId)

        if (deleteError) throw new Error(deleteError.message)

        await this.fetchStats()
      } catch (error: unknown) {
        const errorMessage =
          error instanceof Error ? error.message : 'An unknown error occurred'
        this.error = errorMessage
        throw error
      } finally {
        this.loading = false
      }
    },
  },

  getters: {
    getStats: (state) => state.stats,
    isLoading: (state) => state.loading,
    getError: (state) => state.error,
  },
})
