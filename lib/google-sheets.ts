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

export async function appendToSheet(data: {
  url: string
  agency: string
  source: string
  medium: string
  campaign: string
  motivation: string
  content: string
}) {
  const credentials = getCredentials()

  const auth = new google.auth.GoogleAuth({
    credentials,
    scopes: ['https://www.googleapis.com/auth/spreadsheets'],
  })

  const sheets = google.sheets({ version: 'v4', auth })

  const timestamp = new Date().toISOString()

  const values = [
    [
      timestamp,
      data.url,
      data.agency || '',
      data.source,
      data.medium || '',
      data.campaign,
      data.motivation || '',
      data.content || '',
    ],
  ]

  try {
    await sheets.spreadsheets.values.append({
      spreadsheetId: SHEET_ID,
      range: `${SHEET_TAB}!A:H`,
      valueInputOption: 'USER_ENTERED',
      requestBody: {
        values,
      },
    })

    return { success: true }
  } catch (error) {
    console.error('Error appending to Google Sheets:', error)
    throw error
  }
}
