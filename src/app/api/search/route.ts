import { NextRequest, NextResponse } from 'next/server'
import { db } from '@/lib/db'
import ZAI from 'z-ai-web-dev-sdk'

interface SearchParams {
  query?: string
  category?: string
  location?: string
  lat?: number
  lng?: number
  radius?: number
  verified?: boolean
  featured?: boolean
  page?: number
  limit?: number
  sortBy?: 'relevance' | 'name' | 'rating' | 'distance' | 'created'
  sortOrder?: 'asc' | 'desc'
}

interface SearchResult {
  id: string
  name: string
  slug: string
  description?: string
  category: string
  address: string
  phone?: string
  email?: string
  website?: string
  rating?: number
  reviewCount: number
  verified: boolean
  featured: boolean
  distance?: number
  relevanceScore: number
  thumbnail?: string
}

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url)
    
    const params: SearchParams = {
      query: searchParams.get('q') || undefined,
      category: searchParams.get('category') || undefined,
      location: searchParams.get('location') || undefined,
      lat: searchParams.get('lat') ? parseFloat(searchParams.get('lat')!) : undefined,
      lng: searchParams.get('lng') ? parseFloat(searchParams.get('lng')!) : undefined,
      radius: searchParams.get('radius') ? parseInt(searchParams.get('radius')!) : undefined,
      verified: searchParams.get('verified') === 'true',
      featured: searchParams.get('featured') === 'true',
      page: searchParams.get('page') ? parseInt(searchParams.get('page')!) : 1,
      limit: searchParams.get('limit') ? parseInt(searchParams.get('limit')!) : 20,
      sortBy: (searchParams.get('sortBy') as any) || 'relevance',
      sortOrder: (searchParams.get('sortOrder') as any) || 'desc'
    }

    const results = await performSearch(params)
    
    // Log search for analytics
    await logSearch(params, results.length)
    
    return NextResponse.json({
      success: true,
      data: results.items,
      pagination: results.pagination,
      suggestions: results.suggestions,
      filters: results.filters
    })
  } catch (error) {
    console.error('Search error:', error)
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
  }
}

export async function POST(request: NextRequest) {
  try {
    const { action, ...data } = await request.json()

    if (action === 'voice') {
      return await handleVoiceSearch(data.audio)
    }

    if (action === 'suggestions') {
      return await getSearchSuggestions(data.query)
    }

    if (action === 'recommendations') {
      return await getRecommendations(data.userId, data.entryId)
    }

    if (action === 'similar') {
      return await getSimilarEntries(data.entryId)
    }

    return NextResponse.json({ error: 'Invalid action' }, { status: 400 })
  } catch (error) {
    console.error('Search POST error:', error)
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
  }
}

async function performSearch(params: SearchParams) {
  const page = params.page || 1
  const limit = Math.min(params.limit || 20, 100)
  const offset = (page - 1) * limit

  // Build where clause
  const where: any = {
    status: 'ACTIVE'
  }

  if (params.verified) {
    where.verified = true
  }

  if (params.featured) {
    where.featured = true
  }

  if (params.category) {
    where.category = {
      name: { contains: params.category, mode: 'insensitive' }
    }
  }

  if (params.query) {
    where.OR = [
      { name: { contains: params.query, mode: 'insensitive' } },
      { description: { contains: params.query, mode: 'insensitive' } },
      { tags: { contains: params.query, mode: 'insensitive' } }
    ]
  }

  if (params.location) {
    where.location = {
      OR: [
        { address: { contains: params.location, mode: 'insensitive' } },
        { area: { contains: params.location, mode: 'insensitive' } },
        { landmark: { contains: params.location, mode: 'insensitive' } }
      ]
    }
  }

  // Get total count for pagination
  const total = await db.directoryEntry.count({ where })

  // Get entries with includes
  const entries = await db.directoryEntry.findMany({
    where,
    include: {
      category: true,
      location: true,
      contact: true,
      business: true,
      school: true,
      embassy: true,
      government: true,
      ngo: true,
      individual: true
    },
    skip: offset,
    take: limit,
    orderBy: buildOrderBy(params)
  })

  // Calculate relevance scores and distances
  const results: SearchResult[] = []
  for (const entry of entries) {
    const relevanceScore = calculateRelevanceScore(entry, params.query || '')
    const distance = params.lat && params.lng ? calculateDistance(
      params.lat, params.lng,
      entry.location.latitude || 0,
      entry.location.longitude || 0
    ) : undefined

    results.push({
      id: entry.id,
      name: entry.name,
      slug: entry.slug,
      description: entry.description,
      category: entry.category.name,
      address: entry.location.address,
      phone: entry.contact.phone,
      email: entry.contact.email,
      website: entry.contact.website,
      rating: entry.rating,
      reviewCount: entry.reviewCount,
      verified: entry.verified,
      featured: entry.featured,
      distance,
      relevanceScore,
      thumbnail: entry.images ? JSON.parse(entry.images)[0] : undefined
    })
  }

  // Sort results
  const sortedResults = sortResults(results, params.sortBy || 'relevance', params.sortOrder || 'desc')

  // Get suggestions
  const suggestions = await getSearchSuggestions(params.query)

  // Get available filters
  const filters = await getAvailableFilters(where)

  return {
    items: sortedResults,
    pagination: {
      page,
      limit,
      total,
      totalPages: Math.ceil(total / limit)
    },
    suggestions,
    filters
  }
}

function buildOrderBy(params: SearchParams) {
  const { sortBy, sortOrder } = params
  
  switch (sortBy) {
    case 'name':
      return { name: sortOrder }
    case 'rating':
      return { rating: sortOrder === 'desc' ? 'desc' : 'asc' }
    case 'created':
      return { createdAt: sortOrder }
    case 'distance':
      // Distance calculation requires post-processing
      return { createdAt: sortOrder }
    default:
      return { relevanceScore: sortOrder === 'desc' ? 'desc' : 'asc' }
  }
}

function calculateRelevanceScore(entry: any, query: string): number {
  let score = 0
  
  if (!query) return 1.0
  
  const queryLower = query.toLowerCase()
  
  // Name match (highest weight)
  if (entry.name.toLowerCase().includes(queryLower)) {
    score += 0.5
    if (entry.name.toLowerCase().startsWith(queryLower)) {
      score += 0.2
    }
  }
  
  // Category match
  if (entry.category?.name?.toLowerCase().includes(queryLower)) {
    score += 0.3
  }
  
  // Description match
  if (entry.description?.toLowerCase().includes(queryLower)) {
    score += 0.2
  }
  
  // Tags match
  if (entry.tags) {
    const tags = JSON.parse(entry.tags)
    if (tags.some((tag: string) => tag.toLowerCase().includes(queryLower))) {
      score += 0.1
    }
  }
  
  // Verified bonus
  if (entry.verified) {
    score += 0.1
  }
  
  // Featured bonus
  if (entry.featured) {
    score += 0.05
  }
  
  return Math.min(score, 1.0)
}

function calculateDistance(lat1: number, lng1: number, lat2: number, lng2: number): number {
  const R = 6371 // Earth's radius in kilometers
  const dLat = (lat2 - lat1) * Math.PI / 180
  const dLng = (lng2 - lng1) * Math.PI / 180
  const a = Math.sin(dLat/2) * Math.sin(dLat/2) +
    Math.cos(lat1 * Math.PI / 180) * Math.cos(lat2 * Math.PI / 180) *
    Math.sin(dLng/2) * Math.sin(dLng/2)
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1-a))
  return R * c
}

function sortResults(results: SearchResult[], sortBy: string, sortOrder: string): SearchResult[] {
  const sorted = [...results]
  
  sorted.sort((a, b) => {
    let comparison = 0
    
    switch (sortBy) {
      case 'name':
        comparison = a.name.localeCompare(b.name)
        break
      case 'rating':
        comparison = (a.rating || 0) - (b.rating || 0)
        break
      case 'distance':
        comparison = (a.distance || Infinity) - (b.distance || Infinity)
        break
      case 'created':
        // This would require created date in the result
        break
      default:
        comparison = a.relevanceScore - b.relevanceScore
    }
    
    return sortOrder === 'desc' ? -comparison : comparison
  })
  
  return sorted
}

async function getSearchSuggestions(query?: string) {
  if (!query || query.length < 2) {
    return []
  }

  try {
    // Get popular search terms from logs
    const popularSearches = await db.searchLog.groupBy({
      by: ['query'],
      _count: {
        query: true
      },
      where: {
        query: {
          contains: query,
          mode: 'insensitive'
        }
      },
      orderBy: {
        _count: {
          query: 'desc'
        }
      },
      take: 5
    })

    // Get matching category names
    const categories = await db.category.findMany({
      where: {
        name: {
          contains: query,
          mode: 'insensitive'
        }
      },
      take: 3
    })

    // Get matching entry names
    const entries = await db.directoryEntry.findMany({
      where: {
        name: {
          contains: query,
          mode: 'insensitive'
        },
        status: 'ACTIVE'
      },
      select: {
        name: true,
        category: {
          select: {
            name: true
          }
        }
      },
      take: 5
    })

    return [
      ...popularSearches.map(item => ({ 
        type: 'popular', 
        text: item.query, 
        count: item._count.query 
      })),
      ...categories.map(cat => ({ 
        type: 'category', 
        text: cat.name 
      })),
      ...entries.map(entry => ({ 
        type: 'entry', 
        text: entry.name,
        category: entry.category.name 
      }))
    ]
  } catch (error) {
    console.error('Suggestions error:', error)
    return []
  }
}

async function getAvailableFilters(where: any) {
  try {
    // Get categories with counts
    const categories = await db.category.findMany({
      include: {
        _count: {
          select: {
            entries: {
              where
            }
          }
        }
      },
      orderBy: {
        entries: {
          _count: 'desc'
        }
      },
      take: 10
    })

    // Get verification status counts
    const verificationCounts = await db.directoryEntry.groupBy({
      by: ['verified'],
      _count: {
        id: true
      },
      where
    })

    // Get featured status counts
    const featuredCounts = await db.directoryEntry.groupBy({
      by: ['featured'],
      _count: {
        id: true
      },
      where
    })

    return {
      categories: categories.map(cat => ({
        id: cat.id,
        name: cat.name,
        count: cat._count.entries
      })),
      verification: verificationCounts.map(item => ({
        verified: item.verified,
        count: item._count.id
      })),
      featured: featuredCounts.map(item => ({
        featured: item.featured,
        count: item._count.id
      }))
    }
  } catch (error) {
    console.error('Filters error:', error)
    return {}
  }
}

async function logSearch(params: SearchParams, resultCount: number) {
  try {
    await db.searchLog.create({
      data: {
        query: params.query || '',
        category: params.category,
        location: params.location,
        results: resultCount
      }
    })
  } catch (error) {
    console.error('Search log error:', error)
  }
}

async function handleVoiceSearch(audioData: string) {
  try {
    const zai = await ZAI.create()
    
    // In a real implementation, this would use speech-to-text
    // For now, simulate voice search with AI interpretation
    const prompt = `
    Interpret this voice search request for Abuja directory and convert to text search query:
    Audio data would be processed here.
    
    Common patterns:
    - "find me restaurants near wuse" -> "restaurants wuse"
    - "show me hospitals in abuja" -> "hospitals abuja"
    - "where can I find a good school" -> "schools"
    - "embassies in abuja" -> "embassies"
    
    Return the search query in JSON format:
    {
      "query": "search query text",
      "category": "category if specified",
      "location": "location if specified"
    }
    `

    const completion = await zai.chat.completions.create({
      messages: [
        {
          role: 'system',
          content: 'You are a voice search interpreter for Abuja directory. Convert voice requests to search queries.'
        },
        {
          role: 'user',
          content: prompt
        }
      ],
      temperature: 0.1
    })

    const result = JSON.parse(completion.choices[0]?.message?.content || '{}')
    
    return NextResponse.json({ success: true, data: result })
  } catch (error) {
    console.error('Voice search error:', error)
    return NextResponse.json({ error: 'Voice search failed' }, { status: 500 })
  }
}

async function getRecommendations(userId?: string, entryId?: string) {
  try {
    let recommendations = []
    
    if (entryId) {
      // Get similar entries based on the current entry
      const entry = await db.directoryEntry.findUnique({
        where: { id: entryId },
        include: { category: true }
      })
      
      if (entry) {
        const similar = await db.directoryEntry.findMany({
          where: {
            id: { not: entryId },
            categoryId: entry.categoryId,
            status: 'ACTIVE'
          },
          include: {
            category: true,
            location: true,
            contact: true
          },
          take: 5,
          orderBy: {
            rating: 'desc'
          }
        })
        
        recommendations = similar.map(item => ({
          id: item.id,
          name: item.name,
          category: item.category.name,
          rating: item.rating,
          verified: item.verified,
          reason: `Similar to ${entry.name}`
        }))
      }
    }
    
    if (userId) {
      // Get user-based recommendations from search history
      const userSearches = await db.searchLog.findMany({
        where: { userId },
        orderBy: { createdAt: 'desc' },
        take: 10,
        distinct: ['query']
      })
      
      // Find entries matching user's search patterns
      for (const search of userSearches) {
        const matches = await db.directoryEntry.findMany({
          where: {
            OR: [
              { name: { contains: search.query, mode: 'insensitive' } },
              { description: { contains: search.query, mode: 'insensitive' } }
            ],
            status: 'ACTIVE'
          },
          take: 2,
          include: {
            category: true
          }
        })
        
        for (const match of matches) {
          if (!recommendations.find(r => r.id === match.id)) {
            recommendations.push({
              id: match.id,
              name: match.name,
              category: match.category.name,
              rating: match.rating,
              verified: match.verified,
              reason: `Based on your search for "${search.query}"`
            })
          }
        }
      }
    }
    
    return NextResponse.json({ success: true, data: recommendations.slice(0, 5) })
  } catch (error) {
    console.error('Recommendations error:', error)
    return NextResponse.json({ error: 'Recommendations failed' }, { status: 500 })
  }
}

async function getSimilarEntries(entryId: string) {
  try {
    const entry = await db.directoryEntry.findUnique({
      where: { id: entryId },
      include: { 
        category: true,
        location: true,
        business: true,
        school: true,
        embassy: true,
        government: true,
        ngo: true,
        individual: true
      }
    })
    
    if (!entry) {
      return NextResponse.json({ success: true, data: [] })
    }
    
    // Find similar entries based on multiple factors
    const similar = await db.directoryEntry.findMany({
      where: {
        id: { not: entryId },
        status: 'ACTIVE',
        OR: [
          { categoryId: entry.categoryId },
          { location: { area: entry.location.area } }
        ]
      },
      include: {
        category: true,
        location: true,
        contact: true
      },
      take: 10
    })
    
    // Calculate similarity scores
    const scored = similar.map(item => {
      let score = 0
      
      // Same category
      if (item.categoryId === entry.categoryId) score += 0.4
      
      // Same area
      if (item.location.area === entry.location.area) score += 0.3
      
      // Similar name
      if (calculateSimilarity(entry.name, item.name) > 0.5) score += 0.2
      
      // Both verified
      if (entry.verified && item.verified) score += 0.1
      
      return {
        id: item.id,
        name: item.name,
        category: item.category.name,
        address: item.location.address,
        rating: item.rating,
        verified: item.verified,
        similarityScore: score
      }
    })
    
    // Sort by similarity score
    scored.sort((a, b) => b.similarityScore - a.similarityScore)
    
    return NextResponse.json({ success: true, data: scored.slice(0, 5) })
  } catch (error) {
    console.error('Similar entries error:', error)
    return NextResponse.json({ error: 'Failed to get similar entries' }, { status: 500 })
  }
}

function calculateSimilarity(str1: string, str2: string): number {
  const longer = str1.length > str2.length ? str1 : str2
  const shorter = str1.length > str2.length ? str2 : str1
  
  if (longer.length === 0) return 1.0
  
  const editDistance = levenshteinDistance(longer, shorter)
  return (longer.length - editDistance) / longer.length
}

function levenshteinDistance(str1: string, str2: string): number {
  const matrix = Array(str2.length + 1).fill(null).map(() => Array(str1.length + 1).fill(null))

  for (let i = 0; i <= str1.length; i++) matrix[0][i] = i
  for (let j = 0; j <= str2.length; j++) matrix[j][0] = j

  for (let j = 1; j <= str2.length; j++) {
    for (let i = 1; i <= str1.length; i++) {
      const indicator = str1[i - 1] === str2[j - 1] ? 0 : 1
      matrix[j][i] = Math.min(
        matrix[j][i - 1] + 1,
        matrix[j - 1][i] + 1,
        matrix[j - 1][i - 1] + indicator
      )
    }
  }

  return matrix[str2.length][str1.length]
}