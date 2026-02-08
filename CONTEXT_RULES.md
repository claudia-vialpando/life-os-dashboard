# 🤖 Context-Aware Tagging Rules

## How the System Categorizes Activities

The Life OS dashboard uses intelligent content analysis to automatically categorize activities into **Renjoy**, **Personal**, or **Luminary** without you having to manually tag everything.

---

## Rule Priority (Top to Bottom)

### 1. Source-Based Rules (Highest Priority)

| Source | Category | Always? | Why |
|--------|----------|---------|-----|
| **Slack** | `renjoy` | ✅ Yes | Slack is only used for Renjoy team communication |
| **Telegram** | Analyze content ⬇️ | No | Mixed use - need to check message content |

---

## 2. Content Analysis (Telegram + Unknown Sources)

### Luminary Mind Wellness Keywords
Matches any of these → Category: `luminary`

- `kim` / `kimberly`
- `clinic`
- `patient` / `patients`
- `luminary`
- `therapy` / `therapist`
- `psych` / `psychiatry` / `psychiatric`
- `counseling` / `counselor`
- `mental health`
- `intake` / `assessment`
- `appointment` (+ patient context)

**Examples:**
```
"Kim has 3 patients today" → luminary
"Luminary Mind Wellness billing processed" → luminary
"Patient intake scheduled for Thursday" → luminary
"Clinic calendar synced" → luminary
```

---

### Personal Life Keywords
Matches any of these → Category: `personal`

- `server` / `beelink`
- `house` / `home`
- `kids` / `kennedy` / `reagan` / `mikey`
- `family`
- `grocery` / `groceries` / `costco` / `instacart`
- `home assistant`
- `barn` / `garage`
- `tesla` / `car` (personal context)
- `moose` (your dog)
- `school` / `preschool` / `daycare`
- `vacation` / `travel` (personal context)

**Examples:**
```
"Barn heater temperature alert" → personal
"Kennedy school pickup at 3pm" → personal
"Beelink server restarted" → personal
"Grocery order from Costco arrived" → personal
"Home Assistant automation triggered" → personal
```

---

### Renjoy Business Keywords
Matches any of these → Category: `renjoy`

- `property` / `properties`
- `guest` / `guests`
- `revenue` / `income`
- `booking` / `reservation`
- `guesty`
- `renjoy`
- `rental` / `rentals`
- `occupancy`
- `cleaners` / `cleaning` (property context)
- `maintenance` (property context)
- `payout` / `payment` (business context)

**Examples:**
```
"Synced 47 properties from Guesty" → renjoy
"Guest checked in at Mountain View Cabin" → renjoy
"Revenue report: $487k for February" → renjoy
"Cleaning scheduled for 5 properties" → renjoy
"Booking received for March 15-20" → renjoy
```

---

## 3. Default Fallback

If no keywords match: **Default to `personal`**

Why? Better to over-tag personal stuff than accidentally categorize sensitive business info incorrectly.

---

## Advanced Examples

### Ambiguous Cases

| Message | Category | Reasoning |
|---------|----------|-----------|
| "Meeting at 3pm" | `personal` | No clear indicators → default |
| "Call Luke about the property" | `renjoy` | "property" keyword + Luke is Renjoy partner |
| "Kim's car needs service" | `personal` | "Kim" usually → luminary, but "car service" → personal |
| "Patient John needs rescheduling" | `luminary` | "Patient" keyword |
| "Server maintenance at rental" | `renjoy` | "rental" trumps "server" (context matters) |

### Multi-Category Messages

The system picks the **most specific match first**:

```
"Kim needs to pick up Kennedy from school and then see patients"
```
- Contains: `kim` (luminary), `kennedy` (personal), `school` (personal), `patients` (luminary)
- Result: `luminary` (because patient care is most specific to Luminary)

---

## Customizing Rules

### To Add New Keywords

Edit `lib/supabase.ts`:

```typescript
export function inferCategory(source: string, content: string): Category {
  const lowerContent = content.toLowerCase()
  
  // Add your keywords here:
  if (
    lowerContent.includes('your_new_keyword') ||
    lowerContent.includes('another_keyword')
  ) {
    return 'your_category'
  }
  
  // ... rest of function
}
```

### To Add a New Source Rule

```typescript
// In inferCategory function, add:
if (source.toLowerCase() === 'your_new_source') {
  return 'personal' // or 'renjoy' or 'luminary'
}
```

---

## Testing Your Rules

Use the examples in `examples/openclaw-integration.ts`:

```typescript
import { inferCategory } from '@/lib/supabase'

// Test different messages
console.log(inferCategory('telegram', 'Kim has patients today'))
// Should output: 'luminary'

console.log(inferCategory('telegram', 'Kennedy school pickup'))
// Should output: 'personal'

console.log(inferCategory('slack', 'Revenue report ready'))
// Should output: 'renjoy'
```

---

## Future Enhancements

### Machine Learning (Future)
- Learn from manual corrections
- Improve accuracy over time
- Handle edge cases better

### User Feedback Loop
- Add "wrong category?" button
- Track corrections
- Retrain model

### Confidence Scores
- Show confidence percentage
- Suggest manual review if < 80%

---

## Quick Reference

### Source → Category

| Source | Category |
|--------|----------|
| Slack | `renjoy` |
| Telegram | Analyze |
| Email | Analyze |
| Webhook | Analyze |
| API | Analyze |

### Keywords → Category

| Category | Primary Keywords |
|----------|------------------|
| **Renjoy** | property, guest, revenue, guesty, booking |
| **Personal** | house, kids, server, grocery, home |
| **Luminary** | kim, patient, clinic, therapy, psych |

---

**Remember:** The system is smart, but not perfect. You can always manually correct categories in the database or add new rules based on your patterns.

---

Built by Claudia 🐙
