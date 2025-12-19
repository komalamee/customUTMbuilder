import { NextResponse } from 'next/server'
import { google } from 'googleapis'

// Trim to remove any trailing newlines/whitespace from env var
const SHEET_ID = (process.env.GOOGLE_SHEET_ID || '1156mCkN81UIfPq5Fz_uzEnyX6Xixk8t1SvcUNaomBik').trim()
const SHEET_TAB = 'Automation'

function getCredentials() {
  const credentialsJson = process.env.GOOGLE_CREDENTIALS
  if (!credentialsJson) {
    throw new Error('GOOGLE_CREDENTIALS environment variable is not set')
  }
  return JSON.parse(credentialsJson)
}

export async function GET() {
  try {
    const credentials = getCredentials()

    const auth = new google.auth.GoogleAuth({
      credentials,
      scopes: ['https://www.googleapis.com/auth/spreadsheets.readonly'],
    })

    const sheets = google.sheets({ version: 'v4', auth })

    // Fetch column D (Source column) from the sheet
    const response = await sheets.spreadsheets.values.get({
      spreadsheetId: SHEET_ID,
      range: `${SHEET_TAB}!D:D`,
    })

    const values = response.data.values || []

    // Extract unique sources (skip header row, filter empty)
    const uniqueSources = new Set(
      values
        .slice(1) // Skip header
        .map((row) => row[0])
        .filter((val): val is string => Boolean(val && val.trim()))
    )

    // Combine with default sources and sort
    const defaultSources = ['x', 'tiktok', 'instagram', 'facebook', 'google', 'youtube', 'telegram', 'email', 'reddit', 'discord']
    const allSources = new Set([...defaultSources, ...Array.from(uniqueSources)])
    const sources = Array.from(allSources).sort()

    return NextResponse.json({ sources })
  } catch (error) {
    console.error('Error fetching sources:', error)
    // Return default sources on error
    const defaultSources = ['x', 'tiktok', 'instagram', 'facebook', 'google', 'youtube', 'telegram', 'email', 'reddit', 'discord']
    return NextResponse.json({ sources: defaultSources })
  }
}
