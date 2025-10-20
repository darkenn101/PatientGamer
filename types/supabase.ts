export interface Collection {
  id: number
  user_id: string
  igdb_id: number
  platforms: string[]
  rating: number
  progress: string
  data: any
  how_long_to_beat?: any
  created_at: string
}

export interface Wishlist {
  id: number
  user_id: string
  igdb_id: number
  created_at: string
}

export interface Database {
  public: {
    Tables: {
      collections: {
        Row: Collection
        Insert: Omit<Collection, 'id' | 'created_at'>
        Update: Partial<Omit<Collection, 'id' | 'created_at'>>
      }
      wishlists: {
        Row: Wishlist
        Insert: Omit<Wishlist, 'id' | 'created_at'>
        Update: Partial<Omit<Wishlist, 'id' | 'created_at'>>
      }
    }
  }
}
