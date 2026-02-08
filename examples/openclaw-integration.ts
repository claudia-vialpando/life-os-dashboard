/**
 * OpenClaw Integration Examples
 * 
 * These examples show how to log activities to your Life OS dashboard
 * from OpenClaw scripts, skills, and automations.
 */

import { createClient } from '@supabase/supabase-js'

// Initialize Supabase client
const supabase = createClient(
  process.env.SUPABASE_URL!,
  process.env.SUPABASE_ANON_KEY!
)

/**
 * Example 1: Log a Renjoy sync operation
 */
async function logRenjoySync() {
  const { data, error } = await supabase
    .from('activity_feed')
    .insert([{
      action: 'Synced Guesty - 47 properties updated',
      category: 'renjoy',
      status: 'success',
      metadata: {
        properties_count: 47,
        sync_duration_ms: 3421,
        last_sync: new Date().toISOString()
      }
    }])
  
  if (error) console.error('Error:', error)
  else console.log('✅ Logged Renjoy sync')
}

/**
 * Example 2: Log a personal home automation event
 */
async function logHomeAutomation() {
  const { data, error } = await supabase
    .from('activity_feed')
    .insert([{
      action: 'Barn heater temperature alert',
      category: 'personal',
      status: 'pending',
      metadata: {
        location: 'barn',
        current_temp: 45,
        target_temp: 55,
        device_id: 'heater_barn_01'
      }
    }])
  
  if (error) console.error('Error:', error)
  else console.log('⚠️  Logged barn alert')
}

/**
 * Example 3: Log a Luminary Mind Wellness patient event
 */
async function logLuminaryPatient() {
  const { data, error } = await supabase
    .from('activity_feed')
    .insert([{
      action: 'New patient intake scheduled',
      category: 'luminary',
      status: 'success',
      metadata: {
        patient_initials: 'JD',
        appointment_type: 'initial_consult',
        date: '2026-02-10',
        duration_minutes: 60
      }
    }])
  
  if (error) console.error('Error:', error)
  else console.log('✅ Logged patient intake')
}

/**
 * Example 4: Add a calendar event
 */
async function addCalendarEvent() {
  const { data, error } = await supabase
    .from('calendar_events')
    .insert([{
      title: 'Renjoy Team Standup',
      description: 'Daily team sync',
      start_time: new Date(Date.now() + 86400000).toISOString(), // Tomorrow
      end_time: new Date(Date.now() + 86400000 + 1800000).toISOString(), // +30 min
      category: 'renjoy',
      location: 'Zoom',
      metadata: {
        zoom_link: 'https://zoom.us/j/123456789',
        attendees: ['Luke', 'Jacob', 'Michael']
      }
    }])
  
  if (error) console.error('Error:', error)
  else console.log('📅 Added calendar event')
}

/**
 * Example 5: Context-aware logging from Telegram messages
 */
async function logFromTelegram(message: string, from: string) {
  // Infer category based on content
  let category: 'renjoy' | 'personal' | 'luminary' = 'personal'
  
  const lowerMsg = message.toLowerCase()
  
  if (lowerMsg.includes('kim') || lowerMsg.includes('patient') || lowerMsg.includes('clinic')) {
    category = 'luminary'
  } else if (lowerMsg.includes('property') || lowerMsg.includes('guest') || lowerMsg.includes('revenue')) {
    category = 'renjoy'
  } else if (lowerMsg.includes('house') || lowerMsg.includes('kids') || lowerMsg.includes('server')) {
    category = 'personal'
  }
  
  await supabase
    .from('activity_feed')
    .insert([{
      action: `Telegram from ${from}: ${message.substring(0, 100)}`,
      category,
      status: 'success',
      metadata: {
        source: 'telegram',
        from,
        full_message: message,
        auto_categorized: true
      }
    }])
  
  console.log(`📱 Logged Telegram message as ${category}`)
}

/**
 * Example 6: Batch logging for multiple activities
 */
async function batchLog() {
  const activities = [
    {
      action: 'Grocery list synced from Instacart',
      category: 'personal',
      status: 'success',
      metadata: { items: 15, store: 'Costco' }
    },
    {
      action: 'Renjoy revenue report generated',
      category: 'renjoy',
      status: 'success',
      metadata: { revenue: 487250, period: '2026-02' }
    },
    {
      action: 'Luminary Mind Wellness billing processed',
      category: 'luminary',
      status: 'success',
      metadata: { patient_count: 12, total_billed: 1850 }
    }
  ]
  
  const { data, error } = await supabase
    .from('activity_feed')
    .insert(activities)
  
  if (error) console.error('Error:', error)
  else console.log(`✅ Logged ${activities.length} activities`)
}

/**
 * Example 7: Query recent activities
 */
async function getRecentActivities(category?: string, limit = 10) {
  let query = supabase
    .from('activity_feed')
    .select('*')
    .order('timestamp', { ascending: false })
    .limit(limit)
  
  if (category) {
    query = query.eq('category', category)
  }
  
  const { data, error } = await query
  
  if (error) {
    console.error('Error:', error)
    return []
  }
  
  return data
}

/**
 * Example 8: Integration with OpenClaw heartbeat
 */
async function heartbeatCheck() {
  // This would run on your heartbeat schedule
  // Check various systems and log their status
  
  const checks = [
    { system: 'Guesty API', status: 'success', category: 'renjoy' as const },
    { system: 'Home Assistant', status: 'success', category: 'personal' as const },
    { system: 'Luminary Practice Management', status: 'success', category: 'luminary' as const }
  ]
  
  for (const check of checks) {
    await supabase
      .from('activity_feed')
      .insert([{
        action: `System check: ${check.system}`,
        category: check.category,
        status: check.status,
        metadata: {
          check_type: 'heartbeat',
          timestamp: new Date().toISOString()
        }
      }])
  }
  
  console.log('💓 Heartbeat checks logged')
}

// Export for use in other scripts
export {
  logRenjoySync,
  logHomeAutomation,
  logLuminaryPatient,
  addCalendarEvent,
  logFromTelegram,
  batchLog,
  getRecentActivities,
  heartbeatCheck
}
