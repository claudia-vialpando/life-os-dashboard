import { createClient } from '@supabase/supabase-js'

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL || ''
const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY || ''

export const supabase = createClient(supabaseUrl, supabaseAnonKey)

export type Category = 'renjoy' | 'personal' | 'luminary' | 'all'
export type Status = 'success' | 'failed' | 'pending'

export interface ActivityItem {
  id: string
  timestamp: string
  action: string
  category: Exclude<Category, 'all'>
  status: Status
  metadata: Record<string, any>
}

export interface CalendarEvent {
  id: string
  title: string
  description?: string
  start_time: string
  end_time: string
  category: Exclude<Category, 'all'>
  location?: string
  metadata: Record<string, any>
}

/**
 * Context-aware category tagging based on Michael's rules
 */
export function inferCategory(source: string, content: string): Exclude<Category, 'all'> {
  const lowerContent = content.toLowerCase()
  
  // Slack is always Renjoy
  if (source.toLowerCase() === 'slack') {
    return 'renjoy'
  }
  
  // Telegram: Analyze content
  if (source.toLowerCase() === 'telegram') {
    // Luminary indicators
    if (
      lowerContent.includes('kim') ||
      lowerContent.includes('clinic') ||
      lowerContent.includes('patient') ||
      lowerContent.includes('luminary') ||
      lowerContent.includes('therapy') ||
      lowerContent.includes('psych')
    ) {
      return 'luminary'
    }
    
    // Personal indicators
    if (
      lowerContent.includes('server') ||
      lowerContent.includes('house') ||
      lowerContent.includes('kids') ||
      lowerContent.includes('kennedy') ||
      lowerContent.includes('reagan') ||
      lowerContent.includes('mikey') ||
      lowerContent.includes('beelink') ||
      lowerContent.includes('home assistant') ||
      lowerContent.includes('grocery') ||
      lowerContent.includes('costco')
    ) {
      return 'personal'
    }
    
    // Renjoy indicators (fallback for business terms)
    if (
      lowerContent.includes('property') ||
      lowerContent.includes('guest') ||
      lowerContent.includes('revenue') ||
      lowerContent.includes('booking') ||
      lowerContent.includes('guesty') ||
      lowerContent.includes('renjoy')
    ) {
      return 'renjoy'
    }
  }
  
  // Default: Try to infer from content keywords
  if (
    lowerContent.includes('property') ||
    lowerContent.includes('guest') ||
    lowerContent.includes('revenue') ||
    lowerContent.includes('renjoy')
  ) {
    return 'renjoy'
  }
  
  if (
    lowerContent.includes('kim') ||
    lowerContent.includes('patient') ||
    lowerContent.includes('luminary')
  ) {
    return 'luminary'
  }
  
  // Default to personal
  return 'personal'
}

/**
 * Add activity to feed
 */
export async function logActivity(
  action: string,
  category: Exclude<Category, 'all'>,
  status: Status = 'success',
  metadata: Record<string, any> = {}
) {
  const { data, error } = await supabase
    .from('activity_feed')
    .insert([{ action, category, status, metadata }])
    .select()
  
  if (error) {
    console.error('Error logging activity:', error)
    return null
  }
  
  return data?.[0] as ActivityItem
}

/**
 * Fetch activity feed with optional category filter
 */
export async function getActivityFeed(category: Category = 'all', limit: number = 50) {
  let query = supabase
    .from('activity_feed')
    .select('*')
    .order('timestamp', { ascending: false })
    .limit(limit)
  
  if (category !== 'all') {
    query = query.eq('category', category)
  }
  
  const { data, error } = await query
  
  if (error) {
    console.error('Error fetching activity feed:', error)
    return []
  }
  
  return data as ActivityItem[]
}

/**
 * Search activity feed
 */
export async function searchActivityFeed(searchQuery: string) {
  const { data, error } = await supabase.rpc('search_activity_feed', {
    search_query: searchQuery
  })
  
  if (error) {
    console.error('Error searching:', error)
    // Fallback to simple text search
    const { data: fallbackData } = await supabase
      .from('activity_feed')
      .select('*')
      .or(`action.ilike.%${searchQuery}%,metadata->>description.ilike.%${searchQuery}%`)
      .order('timestamp', { ascending: false })
      .limit(50)
    
    return fallbackData as ActivityItem[] || []
  }
  
  return data as ActivityItem[]
}

/**
 * Fetch calendar events
 */
export async function getCalendarEvents(
  category: Category = 'all',
  startDate?: Date,
  endDate?: Date
) {
  let query = supabase
    .from('calendar_events')
    .select('*')
    .order('start_time', { ascending: true })
  
  if (category !== 'all') {
    query = query.eq('category', category)
  }
  
  if (startDate) {
    query = query.gte('start_time', startDate.toISOString())
  }
  
  if (endDate) {
    query = query.lte('start_time', endDate.toISOString())
  }
  
  const { data, error } = await query
  
  if (error) {
    console.error('Error fetching calendar events:', error)
    return []
  }
  
  return data as CalendarEvent[]
}
