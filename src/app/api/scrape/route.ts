import { NextRequest, NextResponse } from 'next/server'
import ZAI from 'z-ai-web-dev-sdk'
import { db } from '@/lib/db'

// Target websites for Abuja data scraping
const TARGET_SOURCES = {
  businesses: [
    'https://www.abujachamber.com',
    'https://businesslist.com.ng/category/abuja',
    'https://vconnect.com/abuja'
  ],
  schools: [
    'https://education.gov.ng',
    'https://nuc.edu.ng',
    'https://www.abujaschools.com'
  ],
  embassies: [
    'https://foreignaffairs.gov.ng',
    'https://abuja.usembassy.gov',
    'https://ukinnigeria.fco.gov.uk'
  ],
  government: [
    'https://www.fct.gov.ng',
    'https://www.gov.ng',
    'https://ecowas.int'
  ],
  ngos: [
    'https://ngocode.net',
    'https://www.cac.gov.ng',
    'https://nigerianredcross.org'
  ]
}

interface ScrapedData {
  name: string
  description?: string
  address: string
  phone?: string
  email?: string
  website?: string
  category: string
  subcategory?: string
  source: string
  confidence: number
}

export async function POST(request: NextRequest) {
  try {
    const { action, category, urls } = await request.json()

    if (action === 'scrape') {
      const results = await scrapeData(category, urls || TARGET_SOURCES[category as keyof typeof TARGET_SOURCES])
      return NextResponse.json({ success: true, data: results })
    }

    if (action === 'process') {
      const { data } = await request.json()
      const processed = await processScrapedData(data)
      return NextResponse.json({ success: true, data: processed })
    }

    return NextResponse.json({ error: 'Invalid action' }, { status: 400 })
  } catch (error) {
    console.error('Scraping error:', error)
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
  }
}

async function scrapeData(category: string, urls: string[]): Promise<ScrapedData[]> {
  const zai = await ZAI.create()
  const results: ScrapedData[] = []

  for (const url of urls) {
    try {
      // Use web search to find relevant information
      const searchResult = await zai.functions.invoke('web_search', {
        query: `Abuja ${category} businesses organizations contact information`,
        num: 10
      })

      // Process search results
      for (const item of searchResult as any[]) {
        const scraped: ScrapedData = {
          name: item.name || '',
          description: item.snippet || '',
          address: '',
          category,
          source: item.url,
          confidence: 0.7
        }

        // Use AI to extract structured data from the search result
        const extractionPrompt = `
        Extract structured information from this business listing:
        Name: ${item.name}
        Description: ${item.snippet}
        URL: ${item.url}
        
        Please extract and return in JSON format:
        - name: Business name
        - description: Business description
        - address: Full address in Abuja
        - phone: Phone number if available
        - email: Email address if available
        - website: Website URL if available
        - subcategory: Type of business/school/embassy/etc.
        
        If information is not available, use null for that field.
        `

        try {
          const completion = await zai.chat.completions.create({
            messages: [
              {
                role: 'system',
                content: 'You are a data extraction expert. Extract structured information from text and return it in JSON format.'
              },
              {
                role: 'user',
                content: extractionPrompt
              }
            ],
            temperature: 0.1
          })

          const extractedContent = completion.choices[0]?.message?.content
          if (extractedContent) {
            const extracted = JSON.parse(extractedContent)
            Object.assign(scraped, extracted)
            scraped.confidence = 0.9
          }
        } catch (extractError) {
          console.error('Extraction error:', extractError)
        }

        results.push(scraped)
      }
    } catch (error) {
      console.error(`Error scraping ${url}:`, error)
    }
  }

  return results
}

async function processScrapedData(data: ScrapedData[]) {
  const processed = []
  
  for (const item of data) {
    try {
      // Check for duplicates
      const existing = await db.directoryEntry.findFirst({
        where: {
          OR: [
            { name: { contains: item.name, mode: 'insensitive' } },
            { slug: { contains: item.name.toLowerCase().replace(/\s+/g, '-') } }
          ]
        }
      })

      if (existing) {
        continue // Skip duplicates
      }

      // Create location
      const location = await db.location.create({
        data: {
          address: item.address || 'Abuja, Nigeria',
          city: 'Abuja',
          state: 'FCT',
          country: 'Nigeria'
        }
      })

      // Create contact
      const contact = await db.contact.create({
        data: {
          phone: item.phone,
          email: item.email,
          website: item.website
        }
      })

      // Find or create category
      let category = await db.category.findFirst({
        where: { name: { equals: item.category, mode: 'insensitive' } }
      })

      if (!category) {
        category = await db.category.create({
          data: {
            name: item.category,
            description: `${item.category} in Abuja`
          }
        })
      }

      // Create directory entry
      const entry = await db.directoryEntry.create({
        data: {
          name: item.name,
          slug: generateSlug(item.name),
          description: item.description,
          categoryId: category.id,
          locationId: location.id,
          contactId: contact.id,
          status: 'PENDING',
          verified: false,
          metadata: JSON.stringify({
            source: item.source,
            confidence: item.confidence,
            scrapedAt: new Date().toISOString()
          })
        }
      })

      // Create specific type entry based on category
      if (item.category === 'businesses') {
        await db.business.create({
          data: {
            entryId: entry.id,
            businessType: 'OTHER',
            services: '[]',
            products: '[]'
          }
        })
      } else if (item.category === 'schools') {
        await db.school.create({
          data: {
            entryId: entry.id,
            schoolType: 'OTHER',
            accreditation: '[]',
            programs: '[]',
            facilities: '[]'
          }
        })
      } else if (item.category === 'embassies') {
        await db.embassy.create({
          data: {
            entryId: entry.id,
            country: extractCountryFromName(item.name),
            embassyType: 'EMBASSY',
            jurisdiction: '[]',
            services: '[]'
          }
        })
      } else if (item.category === 'government') {
        await db.governmentInstitution.create({
          data: {
            entryId: entry.id,
            institutionType: 'AGENCY',
            services: '[]'
          }
        })
      } else if (item.category === 'ngos') {
        await db.ngo.create({
          data: {
            entryId: entry.id,
            ngoType: 'CHARITY',
            focusArea: '[]',
            fundingSources: '[]',
            projects: '[]',
            partnerships: '[]'
          }
        })
      }

      processed.push(entry)
    } catch (error) {
      console.error('Error processing item:', error)
    }
  }

  return processed
}

function generateSlug(name: string): string {
  return name
    .toLowerCase()
    .replace(/[^\w\s-]/g, '')
    .replace(/\s+/g, '-')
    .replace(/-+/g, '-')
    .trim()
}

function extractCountryFromName(name: string): string {
  // Simple extraction - in real implementation, use AI for better accuracy
  const countryPatterns = [
    /united states|us embassy/i,
    /united kingdom|uk high commission/i,
    /canadian/i,
    /german/i,
    /french/i,
    /chinese/i,
    /indian/i,
    /south african/i
  ]

  for (const pattern of countryPatterns) {
    const match = name.match(pattern)
    if (match) {
      return match[0]
    }
  }

  return 'Unknown'
}

export async function GET() {
  try {
    // Get scraping statistics
    const stats = await db.directoryEntry.groupBy({
      by: ['status'],
      _count: {
        id: true
      }
    })

    const categoryStats = await db.category.findMany({
      include: {
        _count: {
          select: {
            entries: true
          }
        }
      }
    })

    return NextResponse.json({
      success: true,
      stats: {
        byStatus: stats,
        byCategory: categoryStats
      }
    })
  } catch (error) {
    console.error('Stats error:', error)
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
  }
}