'use client'

import { useState, useEffect } from 'react'
import { useRouter } from 'next/navigation'
import Link from 'next/link'

interface FormData {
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

interface GeneratedLink {
  campaign: string
  url: string
}

const SHEET_URL = 'https://docs.google.com/spreadsheets/d/1156mCkN81UIfPq5Fz_uzEnyX6Xixk8t1SvcUNaomBik/edit#gid=0'

export default function BulkPage() {
  const router = useRouter()
  const [formData, setFormData] = useState<FormData>({
    agency: '',
    source: '',
    medium: '',
    baseCampaign: '',
    motivation: '',
    content: '',
    count: 10,
    startNumber: 1,
    separator: '_',
  })
  const [generatedLinks, setGeneratedLinks] = useState<GeneratedLink[]>([])
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const [success, setSuccess] = useState(false)
  const [copiedAll, setCopiedAll] = useState(false)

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
    const { name, value, type } = e.target
    setFormData((prev) => ({
      ...prev,
      [name]: type === 'number' ? parseInt(value) || 0 : value,
    }))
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
    setGeneratedLinks([])

    // Validation
    if (!formData.source.trim()) {
      setError('Source is required')
      setLoading(false)
      return
    }
    if (!formData.baseCampaign.trim()) {
      setError('Base campaign name is required')
      setLoading(false)
      return
    }
    if (formData.count < 1 || formData.count > 500) {
      setError('Count must be between 1 and 500')
      setLoading(false)
      return
    }

    try {
      const res = await fetch('/api/generate-bulk', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(formData),
      })

      const data = await res.json()

      if (res.ok && data.success) {
        setGeneratedLinks(data.links)
        setSuccess(true)
        if (data.sheetErrors && data.sheetErrors.length > 0) {
          setError(`Generated ${data.totalGenerated} links. ${data.sheetErrors.length} failed to log to sheet.`)
        }
      } else {
        setError(data.error || 'Failed to generate bulk links')
      }
    } catch {
      setError('Something went wrong. Please try again.')
    } finally {
      setLoading(false)
    }
  }

  const handleCopyAll = async () => {
    try {
      const allUrls = generatedLinks.map((link) => link.url).join('\n')
      await navigator.clipboard.writeText(allUrls)
      setCopiedAll(true)
      setTimeout(() => setCopiedAll(false), 2000)
    } catch {
      setError('Failed to copy')
    }
  }

  const handleCopyAsCSV = async () => {
    try {
      const csvContent = 'Campaign,URL\n' + generatedLinks.map((link) => `${link.campaign},${link.url}`).join('\n')
      await navigator.clipboard.writeText(csvContent)
      setCopiedAll(true)
      setTimeout(() => setCopiedAll(false), 2000)
    } catch {
      setError('Failed to copy')
    }
  }

  const mediumOptions = ['', 'cpc', 'organic', 'influencer', 'paid_social', 'email', 'referral', 'affiliate', 'display']
  const separatorOptions = [
    { value: '_', label: 'Underscore (_)' },
    { value: '-', label: 'Dash (-)' },
    { value: '.', label: 'Dot (.)' },
  ]

  return (
    <div className="min-h-screen bg-gray-50 py-8 px-4">
      <div className="max-w-3xl mx-auto">
        {/* Header */}
        <div className="flex justify-between items-center mb-8">
          <div>
            <h1 className="text-3xl font-bold text-gray-800">Bulk UTM Generator</h1>
            <p className="text-gray-500">Generate multiple tracked links at once</p>
          </div>
          <Link
            href="/builder"
            className="text-purple-600 hover:text-purple-800 text-sm font-medium"
          >
            ← Single Link Builder
          </Link>
        </div>

        {/* Instructions */}
        <div className="bg-blue-50 border border-blue-200 rounded-xl p-4 mb-6">
          <h3 className="font-semibold text-blue-800 mb-2">How bulk generation works</h3>
          <p className="text-sm text-blue-700 mb-2">
            Fill in the common fields, then set a base campaign name. The tool will generate multiple links with incrementing campaign suffixes.
          </p>
          <p className="text-sm text-blue-700">
            Example: Base campaign <code className="bg-blue-100 px-1 rounded">X1_181225</code> with count 3 → <code className="bg-blue-100 px-1 rounded">X1_181225_1</code>, <code className="bg-blue-100 px-1 rounded">X1_181225_2</code>, <code className="bg-blue-100 px-1 rounded">X1_181225_3</code>
          </p>
        </div>

        {/* Form */}
        <div className="bg-white rounded-2xl shadow-lg p-8">
          <form onSubmit={handleSubmit} className="space-y-6">
            {/* Agency */}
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

            {/* Source with Add New */}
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

            {/* Two columns for Motivation and Content */}
            <div className="grid grid-cols-2 gap-4">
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
                  placeholder="e.g., generic"
                />
              </div>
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
                  placeholder="e.g., crate"
                />
              </div>
            </div>

            {/* Campaign base name */}
            <div>
              <label htmlFor="baseCampaign" className="block text-sm font-medium text-gray-700 mb-2">
                Base Campaign Name <span className="text-red-500">*</span>
              </label>
              <input
                type="text"
                id="baseCampaign"
                name="baseCampaign"
                value={formData.baseCampaign}
                onChange={handleChange}
                className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-transparent outline-none transition"
                placeholder="e.g., X1_181225 → generates X1_181225_1, X1_181225_2, etc."
              />
            </div>

            {/* Bulk generation settings */}
            <div className="grid grid-cols-3 gap-4">
              <div>
                <label htmlFor="count" className="block text-sm font-medium text-gray-700 mb-2">
                  Number of Links
                </label>
                <input
                  type="number"
                  id="count"
                  name="count"
                  min="1"
                  max="500"
                  value={formData.count}
                  onChange={handleChange}
                  className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-transparent outline-none transition"
                />
              </div>
              <div>
                <label htmlFor="startNumber" className="block text-sm font-medium text-gray-700 mb-2">
                  Start From
                </label>
                <input
                  type="number"
                  id="startNumber"
                  name="startNumber"
                  min="0"
                  value={formData.startNumber}
                  onChange={handleChange}
                  className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-transparent outline-none transition"
                />
              </div>
              <div>
                <label htmlFor="separator" className="block text-sm font-medium text-gray-700 mb-2">
                  Separator
                </label>
                <select
                  id="separator"
                  name="separator"
                  value={formData.separator}
                  onChange={handleChange}
                  className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-transparent outline-none transition bg-white"
                >
                  {separatorOptions.map((opt) => (
                    <option key={opt.value} value={opt.value}>
                      {opt.label}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            {/* Preview */}
            {formData.baseCampaign && (
              <div className="bg-gray-50 rounded-lg p-4 text-sm">
                <span className="font-medium text-gray-700">Preview: </span>
                <code className="text-purple-600">
                  {formData.baseCampaign}{formData.separator}{formData.startNumber}
                </code>
                {formData.count > 1 && (
                  <>
                    <span className="text-gray-400"> ... </span>
                    <code className="text-purple-600">
                      {formData.baseCampaign}{formData.separator}{formData.startNumber + formData.count - 1}
                    </code>
                  </>
                )}
                <span className="text-gray-500 ml-2">({formData.count} links)</span>
              </div>
            )}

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
              {loading ? `Generating ${formData.count} links...` : `Generate ${formData.count} UTM Links`}
            </button>
          </form>

          {/* Generated URLs */}
          {success && generatedLinks.length > 0 && (
            <div className="mt-8 p-6 bg-green-50 rounded-xl border border-green-200">
              <div className="flex items-center justify-between mb-4">
                <span className="text-green-700 font-semibold">
                  {generatedLinks.length} Links Generated & Logged!
                </span>
                <div className="flex gap-2">
                  <button
                    onClick={handleCopyAll}
                    className="bg-green-600 hover:bg-green-700 text-white px-4 py-2 rounded-lg text-sm font-medium transition"
                  >
                    {copiedAll ? 'Copied!' : 'Copy All URLs'}
                  </button>
                  <button
                    onClick={handleCopyAsCSV}
                    className="bg-green-600 hover:bg-green-700 text-white px-4 py-2 rounded-lg text-sm font-medium transition"
                  >
                    Copy as CSV
                  </button>
                </div>
              </div>
              <div className="bg-white rounded-lg border border-green-200 max-h-96 overflow-y-auto">
                <table className="w-full text-sm">
                  <thead className="bg-green-100 sticky top-0">
                    <tr>
                      <th className="text-left px-4 py-2 font-medium text-green-800">Campaign</th>
                      <th className="text-left px-4 py-2 font-medium text-green-800">URL</th>
                    </tr>
                  </thead>
                  <tbody>
                    {generatedLinks.map((link, i) => (
                      <tr key={i} className="border-t border-green-100">
                        <td className="px-4 py-2 font-mono text-gray-700">{link.campaign}</td>
                        <td className="px-4 py-2 font-mono text-gray-600 break-all">{link.url}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}
        </div>

        {/* Footer */}
        <p className="text-center text-gray-400 text-sm mt-8">
          All links are automatically logged to{' '}
          <a href={SHEET_URL} target="_blank" rel="noopener noreferrer" className="underline hover:text-gray-600">
            Google Sheets
          </a>
        </p>
      </div>
    </div>
  )
}
