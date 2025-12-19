import { NextRequest, NextResponse } from 'next/server'
import { appendToSheet } from '@/lib/google-sheets'

const BASE_URL = 'https://gifts.fun'

interface BulkUTMParams {
  agency: string
  source: string
  medium: string
  baseCampaign: string
  motivation: string
  content: string
  count: number
  startNumber: number
  separator: string
}

function buildUTMUrl(params: {
  agency: string
  source: string
  medium: string
  campaign: string
  motivation: string
  content: string
}): string {
  const url = new URL(BASE_URL)

  // Required params
  url.searchParams.set('utm_source', params.source.toLowerCase().trim())
  url.searchParams.set('utm_campaign', params.campaign.trim())

  // Optional params
  if (params.medium) {
    url.searchParams.set('utm_medium', params.medium.toLowerCase().trim())
  }
  if (params.content) {
    url.searchParams.set('utm_content', params.content.toLowerCase().trim())
  }
  if (params.motivation) {
    url.searchParams.set('utm_term', params.motivation.toLowerCase().trim())
  }
  if (params.agency) {
    url.searchParams.set('utm_agency', params.agency.toLowerCase().trim())
  }

  return url.toString()
}

export async function POST(request: NextRequest) {
  try {
    const body: BulkUTMParams = await request.json()

    // Validate required fields
    if (!body.source || !body.source.trim()) {
      return NextResponse.json({ error: 'Source is required' }, { status: 400 })
    }
    if (!body.baseCampaign || !body.baseCampaign.trim()) {
      return NextResponse.json({ error: 'Base campaign name is required' }, { status: 400 })
    }
    if (!body.count || body.count < 1 || body.count > 500) {
      return NextResponse.json({ error: 'Count must be between 1 and 500' }, { status: 400 })
    }

    const separator = body.separator || '_'
    const startNumber = body.startNumber || 1
    const generatedLinks: { campaign: string; url: string }[] = []
    const errors: string[] = []

    // Generate all links
    for (let i = 0; i < body.count; i++) {
      const campaignSuffix = startNumber + i
      const campaign = `${body.baseCampaign}${separator}${campaignSuffix}`

      const url = buildUTMUrl({
        agency: body.agency || '',
        source: body.source,
        medium: body.medium || '',
        campaign,
        motivation: body.motivation || '',
        content: body.content || '',
      })

      generatedLinks.push({ campaign, url })

      // Log to Google Sheets
      try {
        await appendToSheet({
          url,
          agency: body.agency || '',
          source: body.source,
          medium: body.medium || '',
          campaign,
          motivation: body.motivation || '',
          content: body.content || '',
        })
      } catch (sheetError) {
        console.error(`Failed to log campaign ${campaign} to sheets:`, sheetError)
        errors.push(campaign)
      }
    }

    return NextResponse.json({
      success: true,
      links: generatedLinks,
      totalGenerated: generatedLinks.length,
      sheetErrors: errors.length > 0 ? errors : undefined,
    })
  } catch (error) {
    console.error('Error generating bulk UTM links:', error)
    return NextResponse.json({ error: 'Failed to generate bulk UTM links' }, { status: 500 })
  }
}
