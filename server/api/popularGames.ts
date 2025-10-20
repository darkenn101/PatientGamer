import { defineEventHandler } from 'h3'
import axios from 'axios'

export default defineEventHandler(async () => {
  const CLIENT_ID = process.env.IGDB_CLIENT_ID || ''
  const ACCESS_TOKEN = process.env.IGDB_ACCESS_TOKEN || ''
  const API_URL = 'https://api.igdb.com/v4/games'

  // Log to confirm we're using the right values
  console.log(
    'Using IGDB credentials - Client ID:',
    CLIENT_ID.substring(0, 5) + '...'
  )
  console.log('Using IGDB credentials - Access Token exists:', !!ACCESS_TOKEN)

  if (!CLIENT_ID || !ACCESS_TOKEN) {
    return { error: 'Missing IGDB credentials in environment variables' }
  }

  function addMonths(date: Date, months: number) {
    date.setMonth(date.getMonth() + months)
    return date
  }

  const datelimit = addMonths(new Date(), -12) // 12 months before now
  const datetime = Math.round(datelimit.getTime() / 1000)

  try {
    // Log the query parameters to help debug
    console.log('IGDB query date limit:', datetime)

    const response = await axios.post(
      API_URL,
      `
        fields name, category, platforms.name, platforms.platform_logo.image_id,
              themes.name, genres.name, cover.image_id, slug, total_rating, rating,
              aggregated_rating, rating_count, game_modes.name, dlcs, expansions,
              player_perspectives.name, first_release_date, release_dates.date, storyline, summary,
              version_parent, parent_game, cover.url, screenshots.url;
        where platforms = (6,48)
          & first_release_date > ${datetime}
          & rating_count > 50;

        sort total_rating desc;
        limit 21;
      `,
      {
        headers: {
          'Client-ID': CLIENT_ID,
          Authorization: `Bearer ${ACCESS_TOKEN}`,
        },
      }
    )

    return response.data
  } catch (error: any) {
    console.error('IGDB popular games error:', error.message)
    console.error('IGDB error response:', error.response?.data)
    return {
      error: 'Failed to fetch popular games from IGDB',
      message: error.message,
      status: error.response?.status,
      data: error.response?.data,
    }
  }
})
