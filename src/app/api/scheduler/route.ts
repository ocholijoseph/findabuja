import { NextRequest, NextResponse } from 'next/server'

// Background job scheduler for FINDABUJA
const JOBS = {
  scrapeBusinesses: {
    schedule: '0 */6 * * *', // Every 6 hours
    endpoint: '/api/scrape',
    payload: { action: 'scrape', category: 'businesses' }
  },
  scrapeSchools: {
    schedule: '0 */12 * * *', // Every 12 hours
    endpoint: '/api/scrape',
    payload: { action: 'scrape', category: 'schools' }
  },
  scrapeEmbassies: {
    schedule: '0 0 * * *', // Daily
    endpoint: '/api/scrape',
    payload: { action: 'scrape', category: 'embassies' }
  },
  scrapeGovernment: {
    schedule: '0 */8 * * *', // Every 8 hours
    endpoint: '/api/scrape',
    payload: { action: 'scrape', category: 'government' }
  },
  scrapeNGOs: {
    schedule: '0 */10 * * *', // Every 10 hours
    endpoint: '/api/scrape',
    payload: { action: 'scrape', category: 'ngos' }
  },
  dataCleanup: {
    schedule: '0 2 * * *', // Daily at 2 AM
    endpoint: '/api/data-management',
    payload: { action: 'cleanup' }
  },
  dataVerification: {
    schedule: '0 3 * * *', // Daily at 3 AM
    endpoint: '/api/data-management',
    payload: { action: 'verify' }
  },
  dataDeduplication: {
    schedule: '0 4 * * 0', // Weekly on Sunday at 4 AM
    endpoint: '/api/data-management',
    payload: { action: 'deduplicate' }
  },
  dataEnrichment: {
    schedule: '0 5 * * *', // Daily at 5 AM
    endpoint: '/api/data-management',
    payload: { action: 'enrich' }
  }
}

export async function POST(request: NextRequest) {
  try {
    const { action, jobName } = await request.json()

    if (action === 'run') {
      if (jobName && JOBS[jobName as keyof typeof JOBS]) {
        const job = JOBS[jobName as keyof typeof JOBS]
        const result = await executeJob(job)
        return NextResponse.json({ success: true, job: jobName, result })
      } else {
        // Run all jobs
        const results = {}
        for (const [name, job] of Object.entries(JOBS)) {
          try {
            results[name] = await executeJob(job)
          } catch (error) {
            results[name] = { error: error.message }
          }
        }
        return NextResponse.json({ success: true, results })
      }
    }

    if (action === 'status') {
      const status = await getJobStatus()
      return NextResponse.json({ success: true, status })
    }

    if (action === 'schedule') {
      // In a real implementation, this would set up cron jobs
      return NextResponse.json({ 
        success: true, 
        message: 'Jobs scheduled successfully',
        jobs: Object.keys(JOBS)
      })
    }

    return NextResponse.json({ error: 'Invalid action' }, { status: 400 })
  } catch (error) {
    console.error('Scheduler error:', error)
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
  }
}

async function executeJob(job: any) {
  const baseUrl = process.env.NEXT_PUBLIC_BASE_URL || 'http://localhost:3000'
  const url = `${baseUrl}${job.endpoint}`
  
  const response = await fetch(url, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
    },
    body: JSON.stringify(job.payload)
  })

  if (!response.ok) {
    throw new Error(`Job failed: ${response.statusText}`)
  }

  const result = await response.json()
  
  // Log job execution
  await logJobExecution(job.endpoint, job.payload, result)
  
  return result
}

async function logJobExecution(endpoint: string, payload: any, result: any) {
  try {
    // In a real implementation, this would store job logs in the database
    console.log(`Job executed: ${endpoint}`, {
      payload,
      result,
      timestamp: new Date().toISOString()
    })
  } catch (error) {
    console.error('Failed to log job execution:', error)
  }
}

async function getJobStatus() {
  try {
    // In a real implementation, this would check the status of scheduled jobs
    return {
      totalJobs: Object.keys(JOBS).length,
      lastRun: new Date().toISOString(),
      nextRuns: Object.entries(JOBS).map(([name, job]) => ({
        name,
        schedule: job.schedule,
        nextRun: calculateNextRun(job.schedule)
      }))
    }
  } catch (error) {
    console.error('Failed to get job status:', error)
    return { error: 'Failed to get job status' }
  }
}

function calculateNextRun(schedule: string): string {
  // Simple cron parser for basic schedules
  // In a real implementation, use a proper cron library
  const now = new Date()
  const parts = schedule.split(' ')
  
  if (parts.length !== 5) return now.toISOString()
  
  const [minute, hour, day, month, weekday] = parts
  
  // For simplicity, just add the hour interval to current time
  if (hour === '*/6') {
    const next = new Date(now.getTime() + 6 * 60 * 60 * 1000)
    return next.toISOString()
  }
  
  if (hour === '*/8') {
    const next = new Date(now.getTime() + 8 * 60 * 60 * 1000)
    return next.toISOString()
  }
  
  if (hour === '*/10') {
    const next = new Date(now.getTime() + 10 * 60 * 60 * 1000)
    return next.toISOString()
  }
  
  if (hour === '*/12') {
    const next = new Date(now.getTime() + 12 * 60 * 60 * 1000)
    return next.toISOString()
  }
  
  // For daily jobs, set to next day at specified hour
  if (hour !== '*' && day === '*') {
    const next = new Date(now)
    next.setDate(next.getDate() + 1)
    next.setHours(parseInt(hour), 0, 0, 0)
    return next.toISOString()
  }
  
  // Default: return current time
  return now.toISOString()
}

export async function GET() {
  try {
    const status = await getJobStatus()
    return NextResponse.json({ success: true, status })
  } catch (error) {
    console.error('Status error:', error)
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
  }
}