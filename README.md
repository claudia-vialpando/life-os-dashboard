# 🎯 Life OS - Mission Control Dashboard

A unified dashboard for managing your personal life, business (Renjoy), and wife's practice (Luminary Mind Wellness).

## 🚀 Features

- **Global Category Toggle**: Filter ALL, PERSONAL, RENJOY, or LUMINARY
- **Activity Timeline**: Combined feed of everything happening across your life
- **Unified Calendar**: Color-coded events (Maroon = Renjoy, Blue = Personal, Purple = Luminary)
- **Global Search**: Find anything - "Leak" in Renjoy logs, "Beelink" in Personal, etc.
- **Context-Aware Tagging**: Auto-categorizes based on source (Slack → Renjoy) and content analysis
- **Real-time Updates**: Poll for new activities every 30 seconds
- **Dark Mode**: Easy on the eyes for long work sessions

## 🛠️ Tech Stack

- **Frontend**: Next.js 14 + TypeScript + Tailwind CSS
- **Database**: Supabase (PostgreSQL + Real-time subscriptions)
- **Deployment**: GitHub + Cloudflare Pages
- **Icons**: Lucide React
- **Date Handling**: date-fns

## 📦 Setup Instructions

### 1. Database Setup (Supabase)

1. Create a new Supabase project at [supabase.com](https://supabase.com)
2. Go to the SQL Editor
3. Run the schema from `supabase-schema.sql`:
   ```bash
   # Copy the contents of supabase-schema.sql and paste into Supabase SQL Editor
   ```
4. Get your API credentials from Settings > API:
   - Project URL
   - Anon/Public Key

### 2. Local Development

1. **Install dependencies**:
   ```bash
   npm install
   ```

2. **Configure environment variables**:
   ```bash
   cp .env.example .env.local
   ```
   
   Edit `.env.local`:
   ```env
   NEXT_PUBLIC_SUPABASE_URL=https://your-project.supabase.co
   NEXT_PUBLIC_SUPABASE_ANON_KEY=your-anon-key-here
   ```

3. **Run development server**:
   ```bash
   npm run dev
   ```

4. Open [http://localhost:3000](http://localhost:3000)

### 3. Deployment (Cloudflare Pages)

1. **Push to GitHub**:
   ```bash
   git init
   git add .
   git commit -m "Initial commit: Life OS Dashboard"
   git remote add origin https://github.com/YOUR_USERNAME/life-os-dashboard.git
   git push -u origin main
   ```

2. **Deploy to Cloudflare Pages**:
   - Go to [dash.cloudflare.com](https://dash.cloudflare.com)
   - Navigate to Workers & Pages > Create Application > Pages
   - Connect your GitHub repository
   - Build settings:
     - Framework preset: `Next.js`
     - Build command: `npm run build`
     - Build output directory: `out`
   - Environment variables:
     - Add `NEXT_PUBLIC_SUPABASE_URL`
     - Add `NEXT_PUBLIC_SUPABASE_ANON_KEY`
   - Deploy!

## 🎨 Category System

### Color Coding
- **🔴 Renjoy**: Maroon (`#800020`) - Business operations
- **🔵 Personal**: Blue (`#3b82f6`) - Home, family, personal projects
- **🟣 Luminary**: Purple (`#8b5cf6`) - Kim's Psych NP practice

### Context-Aware Tagging

The system automatically categorizes activities based on:

#### Source-Based Rules
- **Slack** → Always `renjoy`
- **Telegram** → Analyze content:
  - "Kim", "Clinic", "Patient" → `luminary`
  - "Server", "House", "Kids", "Beelink" → `personal`
  - "Property", "Guest", "Revenue" → `renjoy`

#### Content Keywords
- **Renjoy**: property, guest, revenue, booking, guesty
- **Luminary**: kim, patient, clinic, therapy, psych
- **Personal**: server, house, kids, kennedy, reagan, mikey, home assistant, grocery

Default fallback: `personal`

## 📊 Database Schema

### `activity_feed`
- `id` (UUID): Primary key
- `timestamp` (TIMESTAMPTZ): When the activity occurred
- `action` (TEXT): Description of what happened
- `category` (TEXT): 'renjoy' | 'personal' | 'luminary'
- `status` (TEXT): 'success' | 'failed' | 'pending'
- `metadata` (JSONB): Additional details

### `calendar_events`
- `id` (UUID): Primary key
- `title` (TEXT): Event title
- `description` (TEXT): Optional details
- `start_time` (TIMESTAMPTZ): Event start
- `end_time` (TIMESTAMPTZ): Event end
- `category` (TEXT): 'renjoy' | 'personal' | 'luminary'
- `location` (TEXT): Where it's happening
- `metadata` (JSONB): Additional details

## 🔌 Integration Examples

### Log Activity from CLI
```typescript
import { logActivity } from '@/lib/supabase'

// Renjoy sync
await logActivity(
  'Synced Guesty - 47 properties updated',
  'renjoy',
  'success',
  { properties_count: 47, sync_duration_ms: 3421 }
)

// Personal home automation
await logActivity(
  'Barn heater temperature alert',
  'personal',
  'pending',
  { location: 'barn', current_temp: 45, target_temp: 55 }
)

// Luminary patient intake
await logActivity(
  'New patient intake: John D.',
  'luminary',
  'success',
  { patient_initials: 'JD', appointment_type: 'initial_consult' }
)
```

### Context-Aware Inference
```typescript
import { inferCategory } from '@/lib/supabase'

// Slack message → renjoy
const cat1 = inferCategory('slack', 'Revenue report ready')
// Returns: 'renjoy'

// Telegram about kids → personal
const cat2 = inferCategory('telegram', 'Kennedy needs pickup at 3pm')
// Returns: 'personal'

// Telegram about clinic → luminary
const cat3 = inferCategory('telegram', 'Kim has 3 patients today')
// Returns: 'luminary'
```

## 🚧 Roadmap

- [ ] Push notifications for critical events
- [ ] Voice command integration (Alexa/Google Assistant)
- [ ] Mobile app (React Native)
- [ ] AI-powered insights and recommendations
- [ ] Budget tracking integration (Tiller)
- [ ] Home Assistant integration
- [ ] Guesty API sync automation
- [ ] Email digest summaries

## 🐙 Built by Claudia

Your AI assistant • Powered by Claude 3.5 Sonnet

---

**Questions?** Check the inline comments in the code or ask Claudia!
