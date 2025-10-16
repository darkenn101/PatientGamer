import { defineEventHandler } from 'h3'
import axios from 'axios'

export default defineEventHandler(async () => {
  const CLIENT_ID =
    process.env.IGDB_CLIENT_ID || '2nedj0qsrx83i4b2h301ul22an9ozd'
  const ACCESS_TOKEN =
    process.env.IGDB_ACCESS_TOKEN || 's7wq33nh510bkn1rul9ua2wbba0qtm'
  const API_URL = 'https://api.igdb.com/v4/games'

  console.log(
    'Testing IGDB API with Client ID:',
    CLIENT_ID.substring(0, 5) + '...'
  )
  console.log(
    'Testing IGDB API with Access Token:',
    ACCESS_TOKEN ? 'exists' : 'missing'
  )

  try {
    // A much simpler query that should return results
    const response = await axios.post(
      API_URL,
      'fields name, rating; limit 5; sort rating desc;',
      {
        headers: {
          'Client-ID': CLIENT_ID,
          Authorization: `Bearer ${ACCESS_TOKEN}`,
        },
      }
    )

    console.log('IGDB test response status:', response.status)
    console.log('IGDB test response data count:', response.data?.length || 0)

    return {
      success: true,
      data: response.data,
    }
  } catch (error: any) {
    console.error('IGDB test error:', error.message)
    return {
      success: false,
      error: error.message,
      status: error.response?.status,
      data: error.response?.data,
    }
  }
})
