import {
  genres,
  platforms,
  gameModes,
  playerPerspectives,
  themes,
} from '@/utils/searchOptions.js'
import { defineEventHandler, getQuery } from 'h3'
import axios from 'axios'

// Helper to map name to ID
const getIdByName = (name, data) => {
  const item = data.find(
    (entry) => entry.name.toLowerCase() === name.toLowerCase()
  )
  return item ? item.id : null
}

export default defineEventHandler(async (event) => {
  const query = getQuery(event)
  const searchQuery = query.query || null // Optional search query
  const platform = query.platform || '' // Optional platform filter
  const genre = query.genre || '' // Optional genre filter
  const gameMode = query.gameMode || '' // Optional game mode filter
  const perspective = query.perspective || '' // Optional perspective filter
  const theme = query.theme || '' // Optional theme filter
  const ids = query.ids
    ? query.ids
        .split(',')
        .map((id) => id.trim())
        .filter(Boolean)
    : null

  // Map filters
  const genreId = genre ? getIdByName(genre, genres) : null
  const platformId = platform ? getIdByName(platform, platforms) : null
  const gameModeId = gameMode ? getIdByName(gameMode, gameModes) : null
  const perspectiveId = perspective
    ? getIdByName(perspective, playerPerspectives)
    : null
  const themeId = theme ? getIdByName(theme, themes) : null

  const CLIENT_ID =
    process.env.IGDB_CLIENT_ID || '2nedj0qsrx83i4b2h301ul22an9ozd'
  const ACCESS_TOKEN =
    process.env.IGDB_ACCESS_TOKEN || 's7wq33nh510bkn1rul9ua2wbba0qtm'
  const API_URL = 'https://api.igdb.com/v4/games'

  // Log to confirm we're using the right values
  console.log(
    'SearchGames - Using IGDB credentials - Client ID:',
    CLIENT_ID.substring(0, 5) + '...'
  )
  console.log(
    'SearchGames - Using IGDB credentials - Access Token exists:',
    !!ACCESS_TOKEN
  )

  if (!CLIENT_ID || !ACCESS_TOKEN) {
    return { error: 'Missing IGDB credentials in environment variables' }
  }

  // If ids param is present, fetch by IDs only
  if (ids && ids.length > 0) {
    try {
      const response = await axios.post(
        API_URL,
        `fields name, category, platforms.name, platforms.platform_logo.image_id, 
                themes.name, genres.name, cover.image_id, slug, total_rating, rating,
                aggregated_rating, rating_count, game_modes.name, dlcs, expansions,
                player_perspectives.name, first_release_date, release_dates.date, storyline, summary, 
                version_parent, parent_game, cover.url, screenshots.url;
         where id = (${ids.join(',')});
         limit ${ids.length};
        `,
        {
          headers: {
            'Client-ID': CLIENT_ID,
            Authorization: `Bearer ${ACCESS_TOKEN}`,
          },
        }
      )
      return response.data
    } catch (error) {
      console.error('IGDB fetch by ids error:', error.message || error)
      console.error('IGDB error response:', error.response?.data)
      return {
        error: 'Failed to fetch games by ids from IGDB',
        message: error.message || 'Unknown error',
        status: error.response?.status || 'Unknown status',
        data: error.response?.data,
      }
    }
  }

  // Otherwise, do normal search/filter
  const filters = []
  if (platformId) filters.push(`platforms = {${platformId}}`)
  if (genreId) filters.push(`genres = {${genreId}}`)
  if (gameModeId) filters.push(`game_modes = {${gameModeId}}`)
  if (perspectiveId) filters.push(`player_perspectives = {${perspectiveId}}`)
  if (themeId) filters.push(`themes = {${themeId}}`)

  const whereClause = `
    rating != null
    ${filters.length > 0 ? `& ${filters.join(' & ')}` : ''}
  `
  console.log('IGDB search query:', searchQuery)
  console.log('IGDB search filters:', filters)
  console.log('IGDB search where clause:', whereClause.trim())
  try {
    // IGDB API doesn't allow both search and sort in the same query
    // So we'll use one query format for search and another for filtering
    const queryString = searchQuery
      ? `
        fields name, category, platforms.name, platforms.platform_logo.image_id, 
              themes.name, genres.name, cover.image_id, slug, total_rating, rating,
              aggregated_rating, rating_count, game_modes.name, dlcs, expansions,
              player_perspectives.name, first_release_date, release_dates.date, storyline, summary, 
              version_parent, parent_game, cover.url, screenshots.url;
        search "${searchQuery}";
        limit 25;
        `
      : `
        fields name, category, platforms.name, platforms.platform_logo.image_id, 
              themes.name, genres.name, cover.image_id, slug, total_rating, rating,
              aggregated_rating, rating_count, game_modes.name, dlcs, expansions,
              player_perspectives.name, first_release_date, release_dates.date, storyline, summary, 
              version_parent, parent_game, cover.url, screenshots.url;
        where ${whereClause.trim()};
        sort rating desc;
        limit 25;
        `

    console.log('Final IGDB query:', queryString)

    const response = await axios.post(API_URL, queryString, {
      headers: {
        'Client-ID': CLIENT_ID,
        Authorization: `Bearer ${ACCESS_TOKEN}`,
      },
    })

    // If this is a search query (which can't be sorted through the API),
    // sort the results to prioritize games whose titles match the search term and have high ratings
    if (searchQuery && response.data && Array.isArray(response.data)) {
      // First, let's normalize the search query for better matching
      const normalizedQuery = searchQuery.toLowerCase()

      // Assign a relevance score to each game
      response.data.forEach((game) => {
        // Start with a base score
        let relevanceScore = 0

        // Check if the game name exists
        if (game.name) {
          const normalizedName = game.name.toLowerCase()

          // Exact match gets the highest score
          if (normalizedName === normalizedQuery) {
            relevanceScore += 100
          }
          // Title starts with the query
          else if (normalizedName.startsWith(normalizedQuery)) {
            relevanceScore += 80
          }
          // Query is a word in the title
          else if (
            normalizedName.includes(' ' + normalizedQuery + ' ') ||
            normalizedName.includes(normalizedQuery + ' ') ||
            normalizedName.includes(' ' + normalizedQuery)
          ) {
            relevanceScore += 60
          }
          // Title contains the query somewhere
          else if (normalizedName.includes(normalizedQuery)) {
            relevanceScore += 40
          }
          // Each word in the query appears somewhere in the title
          else {
            const queryWords = normalizedQuery.split(' ')
            for (const word of queryWords) {
              if (word.length > 2 && normalizedName.includes(word)) {
                relevanceScore += 10
              }
            }
          }
        }

        // Factor in ratings
        if (game.total_rating !== undefined) {
          // Give a bonus based on rating (0-100)
          relevanceScore += game.total_rating / 10 // Scale down rating impact
        } else if (game.rating !== undefined) {
          relevanceScore += game.rating / 10
        }

        // Store the score for sorting
        game._relevanceScore = relevanceScore
      })

      // Sort by the calculated relevance score
      response.data.sort((a, b) => b._relevanceScore - a._relevanceScore)

      // Remove the temporary scoring property before returning
      response.data.forEach((game) => delete game._relevanceScore)

      console.log(
        'Search results sorted by name relevance and rating on server'
      )
    }

    return response.data
  } catch (error) {
    console.error('IGDB search error:', error.message || error)
    console.error('IGDB error response:', error.response?.data)
    return {
      error: 'Failed to fetch data from IGDB',
      message: error.message || 'Unknown error',
      status: error.response?.status || 'Unknown status',
      data: error.response?.data,
    }
  }
})
