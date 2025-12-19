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

  useEffect(() => {
    const isAuth = localStorage.getItem('utm_auth')
    if (isAuth !== 'true') {
      router.push('/')
    }
  }, [router])

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
    const { name, value } = e.target
    setFormData((prev) => ({ ...prev, [name]: value }))
    setError('')
    setSuccess(false)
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

  const sourceOptions = ['', 'x', 'tiktok', 'instagram', 'facebook', 'google', 'youtube', 'telegram', 'email', 'reddit', 'discord']
  const mediumOptions = ['', 'cpc', 'organic', 'influencer', 'paid_social', 'email', 'referral', 'affiliate', 'display']

  return (
    <div className="min-h-screen bg-gray-50 py-8 px-4">
      <div className="max-w-2xl mx-auto">
        {/* Header */}
        <div className="flex justify-between items-center mb-8">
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

        {/* Form */}
        <div className="bg-white rounded-2xl shadow-lg p-8">
          <form onSubmit={handleSubmit} className="space-y-6">
            {/* Agency */}
            <div>
              <label htmlFor="agency" className="block text-sm font-medium text-gray-700 mb-2">
                Agency
              </label>
              <input
                type="text"
                id="agency"
                name="agency"
                value={formData.agency}
                onChange={handleChange}
                className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-transparent outline-none transition"
                placeholder="e.g., internal, agency_x"
              />
            </div>

            {/* Source - Required */}
            <div>
              <label htmlFor="source" className="block text-sm font-medium text-gray-700 mb-2">
                Platform/Source <span className="text-red-500">*</span>
              </label>
              <select
                id="source"
                name="source"
                value={formData.source}
                onChange={handleChange}
                className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-transparent outline-none transition bg-white"
              >
                {sourceOptions.map((opt) => (
                  <option key={opt} value={opt}>
                    {opt || 'Select a source...'}
                  </option>
                ))}
              </select>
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
          Links are automatically logged to Google Sheets
        </p>
      </div>
    </div>
  )
}
