import { NextRequest, NextResponse } from 'next/server'
import { appendToSheet } from '@/lib/google-sheets'

const BASE_URL = 'https://gifts.fun'

interface UTMParams {
  agency: string
  source: string
  medium: string
  campaign: string
  motivation: string
  content: string
}

function buildUTMUrl(params: UTMParams): string {
  const url = new URL(BASE_URL)

  // Required params
  url.searchParams.set('utm_source', params.source.toLowerCase().trim())
  url.searchParams.set('utm_campaign', params.campaign.trim())

  // Optional params - only add if they have values
  if (params.medium) {
    url.searchParams.set('utm_medium', params.medium.toLowerCase().trim())
  }

  if (params.content) {
    url.searchParams.set('utm_content', params.content.toLowerCase().trim())
  }

  if (params.motivation) {
    url.searchParams.set('utm_term', params.motivation.toLowerCase().trim())
  }

  // Custom agency param (as requested - not standard UTM)
  if (params.agency) {
    url.searchParams.set('agency', params.agency.toLowerCase().trim())
  }

  return url.toString()
}

export async function POST(request: NextRequest) {
  try {
    const body: UTMParams = await request.json()

    // Validate required fields
    if (!body.source || !body.source.trim()) {
      return NextResponse.json({ error: 'Source is required' }, { status: 400 })
    }

    if (!body.campaign || !body.campaign.trim()) {
      return NextResponse.json({ error: 'Campaign is required' }, { status: 400 })
    }

    // Build the UTM URL
    const generatedUrl = buildUTMUrl(body)

    // Log to Google Sheets
    try {
      await appendToSheet({
        url: generatedUrl,
        agency: body.agency || '',
        source: body.source,
        medium: body.medium || '',
        campaign: body.campaign,
        motivation: body.motivation || '',
        content: body.content || '',
      })
    } catch (sheetError) {
      console.error('Failed to log to Google Sheets:', sheetError)
      // Still return the URL even if logging fails
      return NextResponse.json({
        url: generatedUrl,
        warning: 'URL generated but failed to log to Google Sheets',
      })
    }

    return NextResponse.json({
      url: generatedUrl,
      logged: true,
    })
  } catch (error) {
    console.error('Error generating UTM:', error)
    return NextResponse.json({ error: 'Failed to generate UTM link' }, { status: 500 })
  }
}
