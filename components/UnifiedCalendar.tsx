'use client'

import { useEffect, useState } from 'react'
import { format, startOfWeek, addDays, isSameDay, parseISO } from 'date-fns'
import { CalendarEvent, Category, getCalendarEvents } from '@/lib/supabase'
import { Building2, User, Sparkles } from 'lucide-react'

interface UnifiedCalendarProps {
  category: Category
}

export default function UnifiedCalendar({ category }: UnifiedCalendarProps) {
  const [events, setEvents] = useState<CalendarEvent[]>([])
  const [loading, setLoading] = useState(true)
  const [selectedDate, setSelectedDate] = useState(new Date())

  useEffect(() => {
    const fetchEvents = async () => {
      setLoading(true)
      const weekStart = startOfWeek(selectedDate)
      const weekEnd = addDays(weekStart, 7)
      const data = await getCalendarEvents(category, weekStart, weekEnd)
      setEvents(data)
      setLoading(false)
    }

    fetchEvents()
  }, [category, selectedDate])

  const getCategoryColor = (cat: Exclude<Category, 'all'>) => {
    switch (cat) {
      case 'renjoy':
        return 'bg-renjoy text-white'
      case 'personal':
        return 'bg-personal text-white'
      case 'luminary':
        return 'bg-luminary text-white'
    }
  }

  const getCategoryIcon = (cat: Exclude<Category, 'all'>) => {
    switch (cat) {
      case 'renjoy':
        return <Building2 className="w-3 h-3" />
      case 'personal':
        return <User className="w-3 h-3" />
      case 'luminary':
        return <Sparkles className="w-3 h-3" />
    }
  }

  const weekStart = startOfWeek(selectedDate)
  const weekDays = Array.from({ length: 7 }, (_, i) => addDays(weekStart, i))

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-white"></div>
      </div>
    )
  }

  return (
    <div className="space-y-4">
      {/* Week View Header */}
      <div className="grid grid-cols-7 gap-2">
        {weekDays.map((day) => (
          <div
            key={day.toISOString()}
            className={`
              p-3 rounded-lg text-center cursor-pointer transition-colors
              ${
                isSameDay(day, selectedDate)
                  ? 'bg-blue-600 text-white'
                  : 'bg-gray-800 text-gray-400 hover:bg-gray-700'
              }
            `}
            onClick={() => setSelectedDate(day)}
          >
            <div className="text-xs font-semibold">{format(day, 'EEE')}</div>
            <div className="text-lg font-bold">{format(day, 'd')}</div>
            <div className="text-xs">{format(day, 'MMM')}</div>
          </div>
        ))}
      </div>

      {/* Events for Selected Day */}
      <div className="space-y-2">
        <h3 className="text-lg font-semibold text-white mb-3">
          Events for {format(selectedDate, 'EEEE, MMMM d')}
        </h3>
        
        {events.filter((event) => 
          isSameDay(parseISO(event.start_time), selectedDate)
        ).length === 0 ? (
          <p className="text-gray-400 text-center py-8">No events scheduled</p>
        ) : (
          <div className="space-y-3">
            {events
              .filter((event) => isSameDay(parseISO(event.start_time), selectedDate))
              .map((event) => (
                <div
                  key={event.id}
                  className={`
                    p-4 rounded-lg ${getCategoryColor(event.category)}
                    shadow-lg hover:shadow-xl transition-shadow
                  `}
                >
                  <div className="flex items-start gap-3">
                    <div className="mt-1">
                      {getCategoryIcon(event.category)}
                    </div>
                    <div className="flex-1">
                      <h4 className="font-semibold text-lg">{event.title}</h4>
                      {event.description && (
                        <p className="text-sm opacity-90 mt-1">{event.description}</p>
                      )}
                      <div className="flex items-center gap-4 mt-3 text-sm opacity-75">
                        <span>
                          {format(parseISO(event.start_time), 'h:mm a')} - {format(parseISO(event.end_time), 'h:mm a')}
                        </span>
                        {event.location && (
                          <>
                            <span>•</span>
                            <span>{event.location}</span>
                          </>
                        )}
                      </div>
                    </div>
                  </div>
                </div>
              ))}
          </div>
        )}
      </div>

      {/* Week Overview - All Events */}
      <div className="mt-8">
        <h3 className="text-lg font-semibold text-white mb-3">This Week</h3>
        <div className="grid grid-cols-7 gap-2">
          {weekDays.map((day) => {
            const dayEvents = events.filter((event) =>
              isSameDay(parseISO(event.start_time), day)
            )
            return (
              <div key={day.toISOString()} className="space-y-1">
                {dayEvents.map((event) => (
                  <div
                    key={event.id}
                    className={`
                      p-2 rounded text-xs truncate
                      ${getCategoryColor(event.category)}
                      cursor-pointer hover:opacity-80
                    `}
                    onClick={() => setSelectedDate(day)}
                    title={event.title}
                  >
                    <div className="flex items-center gap-1">
                      {getCategoryIcon(event.category)}
                      <span className="truncate">{event.title}</span>
                    </div>
                  </div>
                ))}
              </div>
            )
          })}
        </div>
      </div>
    </div>
  )
}
