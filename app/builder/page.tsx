'use client'

import { useState, useEffect } from 'react'
import { useRouter } from 'next/navigation'

interface FormData {
  agency: string
  source: string
  medium: string
  campaign: string
  motivation: string
  content: string
}

const SHEET_URL = 'https://docs.google.com/spreadsheets/d/1156mCkN81UIfPq5Fz_uzEnyX6Xixk8t1SvcUNaomBik/edit#gid=0'

export default function BuilderPage() {
  const router = useRouter()
  const [formData, setFormData] = useState<FormData>({
    agency: '',
    source: '',
    medium: '',
    campaign: '',
    motivation: '',
    content: '',
  })
  const [generatedUrl, setGeneratedUrl] = useState('')
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const [success, setSuccess] = useState(false)
  const [copied, setCopied] = useState(false)

  // Agency dropdown state
  const [agencies, setAgencies] = useState<string[]>([])
  const [showAddAgency, setShowAddAgency] = useState(false)
  const [newAgency, setNewAgency] = useState('')
  const [loadingAgencies, setLoadingAgencies] = useState(true)

  // Source dropdown state
  const [sources, setSources] = useState<string[]>([])
  const [showAddSource, setShowAddSource] = useState(false)
  const [newSource, setNewSource] = useState('')
  const [loadingSources, setLoadingSources] = useState(true)

  useEffect(() => {
    const isAuth = localStorage.getItem('utm_auth')
    if (isAuth !== 'true') {
      router.push('/')
    }
  }, [router])

  // Fetch agencies from Google Sheets
  useEffect(() => {
    async function fetchAgencies() {
      try {
        const res = await fetch('/api/agencies')
        const data = await res.json()
        if (data.agencies) {
          setAgencies(data.agencies)
        }
      } catch (err) {
        console.error('Failed to fetch agencies:', err)
      } finally {
        setLoadingAgencies(false)
      }
    }
    fetchAgencies()
  }, [])

  // Fetch sources from Google Sheets
  useEffect(() => {
    async function fetchSources() {
      try {
        const res = await fetch('/api/sources')
        const data = await res.json()
        if (data.sources) {
          setSources(data.sources)
        }
      } catch (err) {
        console.error('Failed to fetch sources:', err)
      } finally {
        setLoadingSources(false)
      }
    }
    fetchSources()
  }, [])

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
    const { name, value } = e.target
    setFormData((prev) => ({ ...prev, [name]: value }))
    setError('')
    setSuccess(false)
  }

  const handleAgencySelect = (e: React.ChangeEvent<HTMLSelectElement>) => {
    const value = e.target.value
    if (value === '__add_new__') {
      setShowAddAgency(true)
      setFormData((prev) => ({ ...prev, agency: '' }))
    } else {
      setFormData((prev) => ({ ...prev, agency: value }))
      setShowAddAgency(false)
    }
    setError('')
    setSuccess(false)
  }

  const handleAddNewAgency = () => {
    if (newAgency.trim()) {
      const trimmed = newAgency.trim()
      if (!agencies.includes(trimmed)) {
        setAgencies((prev) => [...prev, trimmed].sort())
      }
      setFormData((prev) => ({ ...prev, agency: trimmed }))
      setNewAgency('')
      setShowAddAgency(false)
    }
  }

  const handleSourceSelect = (e: React.ChangeEvent<HTMLSelectElement>) => {
    const value = e.target.value
    if (value === '__add_new__') {
      setShowAddSource(true)
      setFormData((prev) => ({ ...prev, source: '' }))
    } else {
      setFormData((prev) => ({ ...prev, source: value }))
      setShowAddSource(false)
    }
    setError('')
    setSuccess(false)
  }

  const handleAddNewSource = () => {
    if (newSource.trim()) {
      const trimmed = newSource.trim().toLowerCase()
      if (!sources.includes(trimmed)) {
        setSources((prev) => [...prev, trimmed].sort())
      }
      setFormData((prev) => ({ ...prev, source: trimmed }))
      setNewSource('')
      setShowAddSource(false)
    }
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setLoading(true)
    setError('')
    setSuccess(false)

    // Validate required fields
    if (!formData.source.trim()) {
      setError('Source is required')
      setLoading(false)
      return
    }
    if (!formData.campaign.trim()) {
      setError('Campaign is required')
      setLoading(false)
      return
    }

    try {
      const res = await fetch('/api/generate', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(formData),
      })

      const data = await res.json()

      if (res.ok) {
        setGeneratedUrl(data.url)
        setSuccess(true)
        if (data.warning) {
          setError(data.warning)
        }
      } else {
        setError(data.error || 'Failed to generate UTM')
      }
    } catch {
      setError('Something went wrong. Please try again.')
    } finally {
      setLoading(false)
    }
  }

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(generatedUrl)
      setCopied(true)
      setTimeout(() => setCopied(false), 2000)
    } catch {
      setError('Failed to copy')
    }
  }

  const handleLogout = () => {
    localStorage.removeItem('utm_auth')
    router.push('/')
  }

  const mediumOptions = ['', 'cpc', 'organic', 'influencer', 'paid_social', 'email', 'referral', 'affiliate', 'display']

  return (
    <div className="min-h-screen bg-gray-50 py-8 px-4">
      <div className="max-w-2xl mx-auto">
        {/* Header */}
        <div className="flex justify-between items-center mb-4">
          <div>
            <h1 className="text-3xl font-bold text-gray-800">UTM Builder</h1>
            <p className="text-gray-500">Generate tracked links for gifts.fun</p>
          </div>
          <button
            onClick={handleLogout}
            className="text-gray-500 hover:text-gray-700 text-sm"
          >
            Logout
          </button>
        </div>

        {/* Bulk Generator Banner */}
        <a
          href="/bulk"
          className="block bg-gradient-to-r from-purple-600 to-indigo-600 text-white rounded-xl p-4 mb-6 hover:from-purple-700 hover:to-indigo-700 transition-all shadow-md hover:shadow-lg"
        >
          <div className="flex items-center justify-between">
            <div>
              <h3 className="font-semibold text-lg">Need to generate multiple links?</h3>
              <p className="text-purple-100 text-sm">Use the Bulk Generator to create up to 500 UTM links at once</p>
            </div>
            <div className="text-2xl">→</div>
          </div>
        </a>

        {/* Instructions Box */}
        <div className="bg-blue-50 border border-blue-200 rounded-xl p-4 mb-6">
          <h3 className="font-semibold text-blue-800 mb-2">How to generate a UTM link</h3>
          <ol className="text-sm text-blue-700 space-y-1 list-decimal list-inside">
            <li>Select your Agency (or add a new one if not listed)</li>
            <li>Choose the Platform/Source where traffic will come from</li>
            <li>Select the Medium type (optional but recommended)</li>
            <li>Enter a Campaign name (required) - use format like X1_181225</li>
            <li>Add Motivation and Content for more specific tracking (optional)</li>
            <li>Click Generate - the link is automatically logged to our sheet</li>
          </ol>
          <a
            href={SHEET_URL}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center mt-3 text-blue-600 hover:text-blue-800 text-sm font-medium"
          >
            <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4 mr-1" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10 6H6a2 2 0 00-2 2v10a2 2 0 002 2h10a2 2 0 002-2v-4M14 4h6m0 0v6m0-6L10 14" />
            </svg>
            View UTM Log (Google Sheet)
          </a>
        </div>

        {/* Form */}
        <div className="bg-white rounded-2xl shadow-lg p-8">
          <form onSubmit={handleSubmit} className="space-y-6">
            {/* Agency with Add New */}
            <div>
              <label htmlFor="agency" className="block text-sm font-medium text-gray-700 mb-2">
                Agency
              </label>
              {!showAddAgency ? (
                <select
                  id="agency"
                  name="agency"
                  value={formData.agency}
                  onChange={handleAgencySelect}
                  className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-transparent outline-none transition bg-white"
                  disabled={loadingAgencies}
                >
                  <option value="">{loadingAgencies ? 'Loading agencies...' : 'Select an agency...'}</option>
                  {agencies.map((agency) => (
                    <option key={agency} value={agency}>
                      {agency}
                    </option>
                  ))}
                  <option value="__add_new__">+ Add new agency...</option>
                </select>
              ) : (
                <div className="flex gap-2">
                  <input
                    type="text"
                    value={newAgency}
                    onChange={(e) => setNewAgency(e.target.value)}
                    className="flex-1 px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-transparent outline-none transition"
                    placeholder="Enter new agency name"
                    autoFocus
                  />
                  <button
                    type="button"
                    onClick={handleAddNewAgency}
                    className="px-4 py-3 bg-purple-600 text-white rounded-lg hover:bg-purple-700 transition"
                  >
                    Add
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setShowAddAgency(false)
                      setNewAgency('')
                    }}
                    className="px-4 py-3 border border-gray-300 rounded-lg hover:bg-gray-100 transition"
                  >
                    Cancel
                  </button>
                </div>
              )}
            </div>

            {/* Source - Required with Add New */}
            <div>
              <label htmlFor="source" className="block text-sm font-medium text-gray-700 mb-2">
                Platform/Source <span className="text-red-500">*</span>
              </label>
              {!showAddSource ? (
                <select
                  id="source"
                  name="source"
                  value={formData.source}
                  onChange={handleSourceSelect}
                  className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-transparent outline-none transition bg-white"
                  disabled={loadingSources}
                >
                  <option value="">{loadingSources ? 'Loading sources...' : 'Select a source...'}</option>
                  {sources.map((source) => (
                    <option key={source} value={source}>
                      {source}
                    </option>
                  ))}
                  <option value="__add_new__">+ Add new source...</option>
                </select>
              ) : (
                <div className="flex gap-2">
                  <input
                    type="text"
                    value={newSource}
                    onChange={(e) => setNewSource(e.target.value)}
                    className="flex-1 px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-transparent outline-none transition"
                    placeholder="Enter new source name"
                    autoFocus
                  />
                  <button
                    type="button"
                    onClick={handleAddNewSource}
                    className="px-4 py-3 bg-purple-600 text-white rounded-lg hover:bg-purple-700 transition"
                  >
                    Add
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setShowAddSource(false)
                      setNewSource('')
                    }}
                    className="px-4 py-3 border border-gray-300 rounded-lg hover:bg-gray-100 transition"
                  >
                    Cancel
                  </button>
                </div>
              )}
            </div>

            {/* Medium */}
            <div>
              <label htmlFor="medium" className="block text-sm font-medium text-gray-700 mb-2">
                Medium
              </label>
              <select
                id="medium"
                name="medium"
                value={formData.medium}
                onChange={handleChange}
                className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-transparent outline-none transition bg-white"
              >
                {mediumOptions.map((opt) => (
                  <option key={opt} value={opt}>
                    {opt || 'Select a medium...'}
                  </option>
                ))}
              </select>
            </div>

            {/* Campaign - Required */}
            <div>
              <label htmlFor="campaign" className="block text-sm font-medium text-gray-700 mb-2">
                Campaign <span className="text-red-500">*</span>
              </label>
              <input
                type="text"
                id="campaign"
                name="campaign"
                value={formData.campaign}
                onChange={handleChange}
                className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-transparent outline-none transition"
                placeholder="e.g., X1_181225, TT_launch_jan"
              />
            </div>

            {/* Motivation */}
            <div>
              <label htmlFor="motivation" className="block text-sm font-medium text-gray-700 mb-2">
                Motivation (utm_term)
              </label>
              <input
                type="text"
                id="motivation"
                name="motivation"
                value={formData.motivation}
                onChange={handleChange}
                className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-transparent outline-none transition"
                placeholder="e.g., generic, promo, awareness"
              />
            </div>

            {/* Content */}
            <div>
              <label htmlFor="content" className="block text-sm font-medium text-gray-700 mb-2">
                Content
              </label>
              <input
                type="text"
                id="content"
                name="content"
                value={formData.content}
                onChange={handleChange}
                className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-transparent outline-none transition"
                placeholder="e.g., crate, banner_v1, video_ad"
              />
            </div>

            {/* Error */}
            {error && (
              <div className="bg-red-50 text-red-600 px-4 py-3 rounded-lg text-sm">
                {error}
              </div>
            )}

            {/* Submit Button */}
            <button
              type="submit"
              disabled={loading}
              className="w-full bg-purple-600 hover:bg-purple-700 text-white font-semibold py-3 px-4 rounded-lg transition disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {loading ? 'Generating...' : 'Generate UTM Link'}
            </button>
          </form>

          {/* Generated URL */}
          {success && generatedUrl && (
            <div className="mt-8 p-6 bg-green-50 rounded-xl border border-green-200">
              <div className="flex items-center justify-between mb-3">
                <span className="text-green-700 font-semibold">Link Generated & Logged!</span>
                <button
                  onClick={handleCopy}
                  className="bg-green-600 hover:bg-green-700 text-white px-4 py-2 rounded-lg text-sm font-medium transition"
                >
                  {copied ? 'Copied!' : 'Copy Link'}
                </button>
              </div>
              <div className="bg-white p-4 rounded-lg border border-green-200 break-all text-sm text-gray-700 font-mono">
                {generatedUrl}
              </div>
            </div>
          )}
        </div>

        {/* Footer */}
        <p className="text-center text-gray-400 text-sm mt-8">
          Links are automatically logged to{' '}
          <a href={SHEET_URL} target="_blank" rel="noopener noreferrer" className="underline hover:text-gray-600">
            Google Sheets
          </a>
        </p>
      </div>
    </div>
  )
}
