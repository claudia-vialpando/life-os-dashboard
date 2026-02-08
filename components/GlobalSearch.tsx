'use client'

import { useState } from 'react'
import { Search } from 'lucide-react'
import { searchActivityFeed, ActivityItem } from '@/lib/supabase'

interface GlobalSearchProps {
  onResultsChange: (results: ActivityItem[]) => void
}

export default function GlobalSearch({ onResultsChange }: GlobalSearchProps) {
  const [query, setQuery] = useState('')
  const [isSearching, setIsSearching] = useState(false)

  const handleSearch = async (searchQuery: string) => {
    setQuery(searchQuery)
    
    if (!searchQuery.trim()) {
      onResultsChange([])
      return
    }

    setIsSearching(true)
    try {
      const results = await searchActivityFeed(searchQuery)
      onResultsChange(results)
    } catch (error) {
      console.error('Search error:', error)
    } finally {
      setIsSearching(false)
    }
  }

  return (
    <div className="relative">
      <div className="relative">
        <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-5 h-5" />
        <input
          type="text"
          value={query}
          onChange={(e) => handleSearch(e.target.value)}
          placeholder="Search everywhere... (Leak, Beelink, Guest, etc.)"
          className="w-full pl-10 pr-4 py-3 bg-gray-800 border border-gray-700 rounded-lg text-white placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
        />
        {isSearching && (
          <div className="absolute right-3 top-1/2 transform -translate-y-1/2">
            <div className="animate-spin rounded-full h-5 w-5 border-b-2 border-white"></div>
          </div>
        )}
      </div>
      {query && (
        <button
          onClick={() => {
            setQuery('')
            onResultsChange([])
          }}
          className="absolute right-12 top-1/2 transform -translate-y-1/2 text-gray-400 hover:text-white"
        >
          ✕
        </button>
      )}
    </div>
  )
}
