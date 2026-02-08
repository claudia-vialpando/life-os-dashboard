'use client'

import { useState } from 'react'
import { Activity, Calendar, Terminal } from 'lucide-react'
import CategoryToggle from '@/components/CategoryToggle'
import ActivityFeed from '@/components/ActivityFeed'
import UnifiedCalendar from '@/components/UnifiedCalendar'
import GlobalSearch from '@/components/GlobalSearch'
import { Category, ActivityItem } from '@/lib/supabase'

type View = 'timeline' | 'calendar' | 'search'

export default function Home() {
  const [category, setCategory] = useState<Category>('all')
  const [view, setView] = useState<View>('timeline')
  const [searchResults, setSearchResults] = useState<ActivityItem[]>([])

  const handleSearchResults = (results: ActivityItem[]) => {
    setSearchResults(results)
    if (results.length > 0) {
      setView('timeline')
    }
  }

  return (
    <div className="min-h-screen bg-gray-900">
      {/* Header */}
      <header className="border-b border-gray-800 bg-gray-900/95 backdrop-blur-sm sticky top-0 z-50">
        <div className="container mx-auto px-4 py-6">
          <div className="flex items-center justify-between mb-6">
            <div>
              <h1 className="text-3xl font-bold bg-gradient-to-r from-blue-500 via-purple-500 to-red-500 bg-clip-text text-transparent">
                Life OS
              </h1>
              <p className="text-gray-400 text-sm mt-1">Mission Control Dashboard</p>
            </div>
            <CategoryToggle selected={category} onChange={setCategory} />
          </div>

          {/* Global Search */}
          <GlobalSearch onResultsChange={handleSearchResults} />
        </div>
      </header>

      {/* View Tabs */}
      <div className="border-b border-gray-800 bg-gray-900/50 backdrop-blur-sm sticky top-[140px] z-40">
        <div className="container mx-auto px-4">
          <div className="flex gap-1">
            <button
              onClick={() => {
                setView('timeline')
                setSearchResults([])
              }}
              className={`
                flex items-center gap-2 px-6 py-3 font-semibold transition-colors
                ${
                  view === 'timeline'
                    ? 'bg-gray-800 text-white border-b-2 border-blue-500'
                    : 'text-gray-400 hover:text-white hover:bg-gray-800/50'
                }
              `}
            >
              <Activity className="w-4 h-4" />
              Timeline
            </button>
            <button
              onClick={() => {
                setView('calendar')
                setSearchResults([])
              }}
              className={`
                flex items-center gap-2 px-6 py-3 font-semibold transition-colors
                ${
                  view === 'calendar'
                    ? 'bg-gray-800 text-white border-b-2 border-blue-500'
                    : 'text-gray-400 hover:text-white hover:bg-gray-800/50'
                }
              `}
            >
              <Calendar className="w-4 h-4" />
              Calendar
            </button>
          </div>
        </div>
      </div>

      {/* Main Content */}
      <main className="container mx-auto px-4 py-8">
        {searchResults.length > 0 && (
          <div className="mb-6 p-4 bg-blue-900/20 border border-blue-500/30 rounded-lg">
            <div className="flex items-center gap-2">
              <Terminal className="w-5 h-5 text-blue-400" />
              <span className="text-blue-300">
                Found {searchResults.length} result{searchResults.length !== 1 ? 's' : ''}
              </span>
              <button
                onClick={() => setSearchResults([])}
                className="ml-auto text-sm text-blue-400 hover:text-blue-300"
              >
                Clear Search
              </button>
            </div>
          </div>
        )}

        {view === 'timeline' && (
          <div className="max-w-4xl">
            <div className="mb-6">
              <h2 className="text-2xl font-bold text-white mb-2">Activity Feed</h2>
              <p className="text-gray-400">
                {category === 'all' ? 'Showing all activities' : `Filtered by ${category.toUpperCase()}`}
              </p>
            </div>
            <ActivityFeed category={category} searchResults={searchResults} />
          </div>
        )}

        {view === 'calendar' && (
          <div className="max-w-6xl">
            <div className="mb-6">
              <h2 className="text-2xl font-bold text-white mb-2">Unified Calendar</h2>
              <p className="text-gray-400">
                {category === 'all' ? 'Showing all events' : `Filtered by ${category.toUpperCase()}`}
              </p>
            </div>
            <UnifiedCalendar category={category} />
          </div>
        )}
      </main>

      {/* Footer */}
      <footer className="border-t border-gray-800 mt-12 py-6">
        <div className="container mx-auto px-4 text-center text-gray-500 text-sm">
          <p>Life OS Mission Control • Built with Next.js + Supabase</p>
          <div className="flex justify-center gap-6 mt-3">
            <div className="flex items-center gap-2">
              <span className="w-3 h-3 bg-renjoy rounded-full"></span>
              <span>Renjoy</span>
            </div>
            <div className="flex items-center gap-2">
              <span className="w-3 h-3 bg-personal rounded-full"></span>
              <span>Personal</span>
            </div>
            <div className="flex items-center gap-2">
              <span className="w-3 h-3 bg-luminary rounded-full"></span>
              <span>Luminary Mind Wellness</span>
            </div>
          </div>
        </div>
      </footer>
    </div>
  )
}
