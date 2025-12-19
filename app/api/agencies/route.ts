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

    // Fetch column C (Agency column) from the sheet
    const response = await sheets.spreadsheets.values.get({
      spreadsheetId: SHEET_ID,
      range: `${SHEET_TAB}!C:C`,
    })

    const values = response.data.values || []

    // Extract unique agencies (skip header row, filter empty)
    const uniqueAgencies = new Set(
      values
        .slice(1) // Skip header
        .map((row) => row[0])
        .filter((val): val is string => Boolean(val && val.trim()))
    )
    const agencies = Array.from(uniqueAgencies).sort()

    return NextResponse.json({ agencies })
  } catch (error) {
    console.error('Error fetching agencies:', error)
    return NextResponse.json({ agencies: [], error: 'Failed to fetch agencies' })
  }
}
