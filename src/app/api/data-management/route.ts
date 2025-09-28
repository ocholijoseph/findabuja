import { NextRequest, NextResponse } from 'next/server'
import { db } from '@/lib/db'

export async function POST(request: NextRequest) {
  try {
    const { action } = await request.json()

    switch (action) {
      case 'cleanup':
        return await cleanupData()
      
      case 'verify':
        return await verifyData()
      
      case 'deduplicate':
        return await deduplicateData()
      
      case 'enrich':
        return await enrichData()
      
      default:
        return NextResponse.json({ error: 'Invalid action' }, { status: 400 })
    }
  } catch (error) {
    console.error('Data management error:', error)
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
  }
}

async function cleanupData() {
  const results = {
    removed: 0,
    updated: 0,
    errors: 0
  }

  try {
    // Remove entries with no name or invalid data
    const removed = await db.directoryEntry.deleteMany({
      where: {
        OR: [
          { name: '' },
          { name: null },
          { location: null },
          { contact: null }
        ]
      }
    })
    results.removed = removed.count

    // Update entries with missing slugs
    const entriesWithoutSlugs = await db.directoryEntry.findMany({
      where: { slug: null }
    })

    for (const entry of entriesWithoutSlugs) {
      await db.directoryEntry.update({
        where: { id: entry.id },
        data: { slug: generateSlug(entry.name) }
      })
      results.updated++
    }

    return NextResponse.json({ success: true, results })
  } catch (error) {
    results.errors++
    console.error('Cleanup error:', error)
    return NextResponse.json({ success: false, results, error: 'Cleanup failed' }, { status: 500 })
  }
}

async function verifyData() {
  const results = {
    verified: 0,
    flagged: 0,
    errors: 0
  }

  try {
    // Get unverified entries
    const unverifiedEntries = await db.directoryEntry.findMany({
      where: { verified: false },
      include: {
        location: true,
        contact: true
      }
    })

    for (const entry of unverifiedEntries) {
      try {
        const score = calculateVerificationScore(entry)
        
        if (score >= 0.7) {
          await db.directoryEntry.update({
            where: { id: entry.id },
            data: { 
              verified: true,
              lastVerifiedAt: new Date(),
              status: 'ACTIVE'
            }
          })
          results.verified++
        } else {
          // Flag for manual review
          await db.directoryEntry.update({
            where: { id: entry.id },
            data: { 
              status: 'PENDING',
              metadata: JSON.stringify({
                ...JSON.parse(entry.metadata || '{}'),
                verificationScore: score,
                flaggedAt: new Date().toISOString()
              })
            }
          })
          results.flagged++
        }
      } catch (error) {
        results.errors++
        console.error(`Error verifying entry ${entry.id}:`, error)
      }
    }

    return NextResponse.json({ success: true, results })
  } catch (error) {
    results.errors++
    console.error('Verification error:', error)
    return NextResponse.json({ success: false, results, error: 'Verification failed' }, { status: 500 })
  }
}

async function deduplicateData() {
  const results = {
    duplicates: 0,
    merged: 0,
    errors: 0
  }

  try {
    // Find potential duplicates based on name similarity
    const allEntries = await db.directoryEntry.findMany({
      include: {
        location: true,
        contact: true
      }
    })

    const processed = new Set<string>()
    const duplicates = []

    for (const entry of allEntries) {
      if (processed.has(entry.id)) continue

      const similarEntries = allEntries.filter(other => 
        other.id !== entry.id &&
        !processed.has(other.id) &&
        calculateSimilarity(entry.name, other.name) > 0.8
      )

      if (similarEntries.length > 0) {
        duplicates.push([entry, ...similarEntries])
        similarEntries.forEach(e => processed.add(e.id))
      }
      processed.add(entry.id)
    }

    results.duplicates = duplicates.length

    // Merge duplicates
    for (const duplicateGroup of duplicates) {
      try {
        const primary = duplicateGroup[0]
        const secondaries = duplicateGroup.slice(1)

        // Merge data from secondaries into primary
        const mergedData = {
          description: primary.description || '',
          phone: primary.contact?.phone || '',
          email: primary.contact?.email || '',
          website: primary.contact?.website || '',
          address: primary.location?.address || '',
          views: primary.views,
          rating: primary.rating || 0,
          reviewCount: primary.reviewCount
        }

        for (const secondary of secondaries) {
          // Merge contact info
          if (secondary.contact?.phone && !mergedData.phone) {
            mergedData.phone = secondary.contact.phone
          }
          if (secondary.contact?.email && !mergedData.email) {
            mergedData.email = secondary.contact.email
          }
          if (secondary.contact?.website && !mergedData.website) {
            mergedData.website = secondary.contact.website
          }

          // Merge location info
          if (secondary.location?.address && !mergedData.address) {
            mergedData.address = secondary.location.address
          }

          // Aggregate stats
          mergedData.views += secondary.views
          mergedData.reviewCount += secondary.reviewCount

          // Delete secondary entries
          await db.directoryEntry.delete({ where: { id: secondary.id } })
        }

        // Update primary entry
        await db.directoryEntry.update({
          where: { id: primary.id },
          data: {
            description: mergedData.description,
            views: mergedData.views,
            rating: mergedData.rating,
            reviewCount: mergedData.reviewCount
          }
        })

        // Update contact
        if (primary.contactId) {
          await db.contact.update({
            where: { id: primary.contactId },
            data: {
              phone: mergedData.phone,
              email: mergedData.email,
              website: mergedData.website
            }
          })
        }

        // Update location
        if (primary.locationId) {
          await db.location.update({
            where: { id: primary.locationId },
            data: {
              address: mergedData.address
            }
          })
        }

        results.merged++
      } catch (error) {
        results.errors++
        console.error('Error merging duplicates:', error)
      }
    }

    return NextResponse.json({ success: true, results })
  } catch (error) {
    results.errors++
    console.error('Deduplication error:', error)
    return NextResponse.json({ success: false, results, error: 'Deduplication failed' }, { status: 500 })
  }
}

async function enrichData() {
  const results = {
    enriched: 0,
    errors: 0
  }

  try {
    // Get entries that need enrichment
    const entriesToEnrich = await db.directoryEntry.findMany({
      where: {
        OR: [
          { description: null },
          { description: '' },
          { tags: null },
          { images: null }
        ]
      },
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
      }
    })

    for (const entry of entriesToEnrich) {
      try {
        const enrichment = await generateEnrichment(entry)
        
        await db.directoryEntry.update({
          where: { id: entry.id },
          data: {
            description: enrichment.description || entry.description,
            tags: JSON.stringify(enrichment.tags),
            images: JSON.stringify(enrichment.images),
            metadata: JSON.stringify({
              ...JSON.parse(entry.metadata || '{}'),
              enrichedAt: new Date().toISOString(),
              enrichmentConfidence: enrichment.confidence
            })
          }
        })

        results.enriched++
      } catch (error) {
        results.errors++
        console.error(`Error enriching entry ${entry.id}:`, error)
      }
    }

    return NextResponse.json({ success: true, results })
  } catch (error) {
    results.errors++
    console.error('Enrichment error:', error)
    return NextResponse.json({ success: false, results, error: 'Enrichment failed' }, { status: 500 })
  }
}

function calculateVerificationScore(entry: any): number {
  let score = 0
  
  // Check for required fields
  if (entry.name && entry.name.length > 2) score += 0.2
  if (entry.location?.address && entry.location.address.length > 5) score += 0.2
  if (entry.contact?.phone) score += 0.2
  if (entry.contact?.email) score += 0.1
  if (entry.contact?.website) score += 0.1
  if (entry.description && entry.description.length > 10) score += 0.1
  
  // Check metadata confidence
  const metadata = JSON.parse(entry.metadata || '{}')
  if (metadata.confidence > 0.8) score += 0.1
  
  return Math.min(score, 1.0)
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

function generateSlug(name: string): string {
  return name
    .toLowerCase()
    .replace(/[^\w\s-]/g, '')
    .replace(/\s+/g, '-')
    .replace(/-+/g, '-')
    .trim()
}

async function generateEnrichment(entry: any): Promise<{
  description: string
  tags: string[]
  images: string[]
  confidence: number
}> {
  // This would typically use AI to generate descriptions and tags
  // For now, return basic enrichment based on category
  const category = entry.category?.name || 'general'
  
  const baseDescriptions = {
    businesses: 'A reputable business establishment in Abuja offering quality products and services to the community.',
    schools: 'An educational institution committed to providing quality learning experiences and academic excellence.',
    embassies: 'A diplomatic mission representing international relations and providing consular services.',
    government: 'A government institution serving the public with essential services and administrative functions.',
    ngos: 'A non-governmental organization dedicated to social development and community service.',
    individuals: 'A professional service provider with expertise in their field.'
  }

  const baseTags = {
    businesses: ['business', 'services', 'abuja', 'professional'],
    schools: ['education', 'learning', 'students', 'academic'],
    embassies: ['diplomatic', 'consular', 'international', 'visa'],
    government: ['public', 'administration', 'services', 'official'],
    ngos: ['non-profit', 'community', 'development', 'social'],
    individuals: ['professional', 'expert', 'services', 'consulting']
  }

  return {
    description: baseDescriptions[category as keyof typeof baseDescriptions] || baseDescriptions.general,
    tags: baseTags[category as keyof typeof baseTags] || ['abuja', 'directory'],
    images: [],
    confidence: 0.7
  }
}