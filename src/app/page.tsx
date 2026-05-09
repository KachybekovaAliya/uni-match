'use client'

import { useEffect, useState } from 'react'
import { supabase } from '@/lib/supabase'

type Scholarship = {
  id: number
  title: string
  degrees: string[]
  fund_type: string
  amount_usd: number | null
  coverage_percent: number | null
  funds_raw: string
  deadline: string
  location: string
}

const LOCATIONS = [
  'United States', 'United Kingdom', 'Canada',
  'Europe', 'India', 'Nigeria', 'Pakistan', 'South Africa'
]

const DEGREES = ['Bachelor', 'Master', 'Phd', 'Course']

const FUND_TYPES: Record<string, string> = {
  fully_funded: 'Fully Funded',
  fixed_amount: 'Fixed Amount',
  percentage: 'Percentage',
  partial: 'Partial',
  range: 'Range',
  other: 'Other',
  unknown: 'Unknown',
}

export default function Home() {
  const [scholarships, setScholarships] = useState<Scholarship[]>([])
  const [loading, setLoading] = useState(false)
  const [searched, setSearched] = useState(false)

  // filters
  const [search, setSearch] = useState('')
  const [location, setLocation] = useState('')
  const [degree, setDegree] = useState('')
  const [fundType, setFundType] = useState('')

  async function handleSearch() {
    setLoading(true)
    setSearched(true)

    let query = supabase
      .from('scholarships')
      .select('*')
      .order('amount_usd', { ascending: false, nullsFirst: false })
      .limit(50)

    if (search.trim()) {
      query = query.ilike('title', `%${search.trim()}%`)
    }
    if (location) {
      query = query.eq('location', location)
    }
    if (degree) {
      query = query.contains('degrees', [degree])
    }
    if (fundType) {
      query = query.eq('fund_type', fundType)
    }

    const { data, error } = await query

    if (error) {
      console.error('Supabase error:', error)
      setScholarships([])
    } else {
      setScholarships(data || [])
    }

    setLoading(false)
  }

  function handleReset() {
    setSearch('')
    setLocation('')
    setDegree('')
    setFundType('')
    setScholarships([])
    setSearched(false)
  }

  // load some data on first visit
  useEffect(() => {
    handleSearch()
  }, [])

  return (
    <div className="min-h-screen bg-zinc-950 text-zinc-100">

      {/* header */}
      <header className="border-b border-zinc-800 px-6 py-5">
        <h1 className="text-2xl font-bold tracking-tight">
          🎓 Uni Match
        </h1>
        <p className="text-sm text-zinc-400 mt-1">
          Find scholarships across {LOCATIONS.length} regions · {879} scholarships in database
        </p>
      </header>

      {/* filters */}
      <section className="border-b border-zinc-800 px-6 py-5">
        <div className="flex flex-wrap gap-3 items-end">

          {/* search input */}
          <div className="flex-1 min-w-[200px]">
            <label className="block text-xs text-zinc-500 mb-1">Search</label>
            <input
              type="text"
              placeholder="Scholarship name..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              onKeyDown={(e) => e.key === 'Enter' && handleSearch()}
              className="w-full bg-zinc-900 border border-zinc-700 rounded-lg px-3 py-2 text-sm
                         placeholder:text-zinc-600 focus:outline-none focus:border-zinc-500"
            />
          </div>

          {/* location */}
          <div className="min-w-[160px]">
            <label className="block text-xs text-zinc-500 mb-1">Location</label>
            <select
              value={location}
              onChange={(e) => setLocation(e.target.value)}
              className="w-full bg-zinc-900 border border-zinc-700 rounded-lg px-3 py-2 text-sm
                         focus:outline-none focus:border-zinc-500"
            >
              <option value="">All locations</option>
              {LOCATIONS.map((loc) => (
                <option key={loc} value={loc}>{loc}</option>
              ))}
            </select>
          </div>

          {/* degree */}
          <div className="min-w-[140px]">
            <label className="block text-xs text-zinc-500 mb-1">Degree</label>
            <select
              value={degree}
              onChange={(e) => setDegree(e.target.value)}
              className="w-full bg-zinc-900 border border-zinc-700 rounded-lg px-3 py-2 text-sm
                         focus:outline-none focus:border-zinc-500"
            >
              <option value="">All degrees</option>
              {DEGREES.map((d) => (
                <option key={d} value={d}>{d}</option>
              ))}
            </select>
          </div>

          {/* fund type */}
          <div className="min-w-[150px]">
            <label className="block text-xs text-zinc-500 mb-1">Funding</label>
            <select
              value={fundType}
              onChange={(e) => setFundType(e.target.value)}
              className="w-full bg-zinc-900 border border-zinc-700 rounded-lg px-3 py-2 text-sm
                         focus:outline-none focus:border-zinc-500"
            >
              <option value="">All types</option>
              {Object.entries(FUND_TYPES).map(([key, label]) => (
                <option key={key} value={key}>{label}</option>
              ))}
            </select>
          </div>

          {/* buttons */}
          <button
            onClick={handleSearch}
            className="bg-emerald-600 hover:bg-emerald-500 text-white px-5 py-2 rounded-lg text-sm
                       font-medium transition-colors"
          >
            Search
          </button>
          <button
            onClick={handleReset}
            className="bg-zinc-800 hover:bg-zinc-700 text-zinc-300 px-4 py-2 rounded-lg text-sm
                       transition-colors"
          >
            Reset
          </button>
        </div>
      </section>

      {/* results */}
      <main className="px-6 py-6">

        {/* result count */}
        {searched && !loading && (
          <p className="text-sm text-zinc-500 mb-4">
            Found {scholarships.length} scholarship{scholarships.length !== 1 ? 's' : ''}
            {scholarships.length === 50 && ' (showing first 50)'}
          </p>
        )}

        {/* loading */}
        {loading && (
          <p className="text-zinc-500 text-sm">Loading...</p>
        )}

        {/* cards grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {scholarships.map((s) => (
            <div
              key={s.id}
              className="bg-zinc-900 border border-zinc-800 rounded-xl p-5
                         hover:border-zinc-600 transition-colors"
            >
              {/* title */}
              <h3 className="font-semibold text-sm leading-snug mb-3 line-clamp-2">
                {s.title}
              </h3>

              {/* tags */}
              <div className="flex flex-wrap gap-1.5 mb-3">
                {s.degrees.map((d) => (
                  <span
                    key={d}
                    className="text-xs bg-zinc-800 text-zinc-300 px-2 py-0.5 rounded-full"
                  >
                    {d}
                  </span>
                ))}
                <span className={`text-xs px-2 py-0.5 rounded-full ${
                  s.fund_type === 'fully_funded'
                    ? 'bg-emerald-900/50 text-emerald-400'
                    : 'bg-zinc-800 text-zinc-400'
                }`}>
                  {FUND_TYPES[s.fund_type] || s.fund_type}
                </span>
              </div>

              {/* details */}
              <div className="space-y-1 text-xs text-zinc-400">
                <div className="flex justify-between">
                  <span>💰 {s.funds_raw || 'Not specified'}</span>
                </div>
                <div className="flex justify-between">
                  <span>📍 {s.location}</span>
                  <span>📅 {s.deadline || '—'}</span>
                </div>
              </div>
            </div>
          ))}
        </div>

        {/* empty state */}
        {searched && !loading && scholarships.length === 0 && (
          <div className="text-center py-16 text-zinc-500">
            <p className="text-lg mb-2">No scholarships found</p>
            <p className="text-sm">Try changing your filters</p>
          </div>
        )}
      </main>
    </div>
  )
}