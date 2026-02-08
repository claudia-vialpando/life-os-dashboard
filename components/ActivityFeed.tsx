'use client'

import { useEffect, useState } from 'react'
import { formatDistanceToNow } from 'date-fns'
import { CheckCircle2, XCircle, Clock, Building2, User, Sparkles } from 'lucide-react'
import { ActivityItem, Category, getActivityFeed } from '@/lib/supabase'

interface ActivityFeedProps {
  category: Category
  searchResults?: ActivityItem[]
}

export default function ActivityFeed({ category, searchResults }: ActivityFeedProps) {
  const [activities, setActivities] = useState<ActivityItem[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    if (searchResults && searchResults.length > 0) {
      setActivities(searchResults)
      setLoading(false)
      return
    }

    const fetchActivities = async () => {
      setLoading(true)
      const data = await getActivityFeed(category, 100)
      setActivities(data)
      setLoading(false)
    }

    fetchActivities()
    
    // Poll for updates every 30 seconds
    const interval = setInterval(fetchActivities, 30000)
    return () => clearInterval(interval)
  }, [category, searchResults])

  const getCategoryIcon = (cat: Exclude<Category, 'all'>) => {
    switch (cat) {
      case 'renjoy':
        return <Building2 className="w-5 h-5" />
      case 'personal':
        return <User className="w-5 h-5" />
      case 'luminary':
        return <Sparkles className="w-5 h-5" />
    }
  }

  const getCategoryColor = (cat: Exclude<Category, 'all'>) => {
    switch (cat) {
      case 'renjoy':
        return 'text-renjoy border-renjoy bg-renjoy/10'
      case 'personal':
        return 'text-personal border-personal bg-personal/10'
      case 'luminary':
        return 'text-luminary border-luminary bg-luminary/10'
    }
  }

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'success':
        return <CheckCircle2 className="w-5 h-5 text-green-500" />
      case 'failed':
        return <XCircle className="w-5 h-5 text-red-500" />
      case 'pending':
        return <Clock className="w-5 h-5 text-yellow-500" />
      default:
        return null
    }
  }

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-white"></div>
      </div>
    )
  }

  if (activities.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center h-64 text-gray-400">
        <p className="text-lg">No activities found</p>
        <p className="text-sm mt-2">Try selecting a different category or search term</p>
      </div>
    )
  }

  return (
    <div className="space-y-3">
      {activities.map((activity) => (
        <div
          key={activity.id}
          className={`
            p-4 rounded-lg border-l-4
            bg-gray-800/50 backdrop-blur-sm
            hover:bg-gray-800 transition-colors
            ${getCategoryColor(activity.category)}
          `}
        >
          <div className="flex items-start gap-3">
            {/* Category Icon */}
            <div className={`mt-1 ${getCategoryColor(activity.category)}`}>
              {getCategoryIcon(activity.category)}
            </div>

            {/* Content */}
            <div className="flex-1 min-w-0">
              <div className="flex items-start justify-between gap-2">
                <p className="text-white font-medium">{activity.action}</p>
                {getStatusIcon(activity.status)}
              </div>

              {/* Metadata */}
              {activity.metadata && Object.keys(activity.metadata).length > 0 && (
                <div className="mt-2 text-sm text-gray-400 space-y-1">
                  {Object.entries(activity.metadata).map(([key, value]) => (
                    <div key={key} className="flex gap-2">
                      <span className="text-gray-500">{key}:</span>
                      <span className="text-gray-300">
                        {typeof value === 'object' ? JSON.stringify(value) : String(value)}
                      </span>
                    </div>
                  ))}
                </div>
              )}

              {/* Timestamp and Category Badge */}
              <div className="flex items-center gap-3 mt-3 text-xs">
                <span className="text-gray-500">
                  {formatDistanceToNow(new Date(activity.timestamp), { addSuffix: true })}
                </span>
                <span className={`
                  px-2 py-1 rounded-full font-semibold uppercase tracking-wide
                  ${getCategoryColor(activity.category)}
                `}>
                  {activity.category}
                </span>
              </div>
            </div>
          </div>
        </div>
      ))}
    </div>
  )
}
