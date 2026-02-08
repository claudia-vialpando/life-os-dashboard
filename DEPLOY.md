# 🚀 Deployment Guide

## Prerequisites
- [ ] Supabase account (free tier works)
- [ ] GitHub account
- [ ] Cloudflare account (free tier works)

## Step 1: Supabase Setup (5 minutes)

1. Go to [supabase.com](https://supabase.com) and create a new project
2. Name it "life-os" or similar
3. Set a strong database password (save it somewhere safe)
4. Wait for project to provision (~2 minutes)

### Run the Schema

1. Open your project dashboard
2. Click "SQL Editor" in the left sidebar
3. Click "New Query"
4. Open `supabase-schema.sql` from this project
5. Copy the entire file
6. Paste into the SQL Editor
7. Click "Run" (bottom right)
8. You should see: "Success. No rows returned"

### Get Your API Keys

1. Click "Settings" (gear icon in sidebar)
2. Click "API" under Project Settings
3. Copy these values:
   - **Project URL**: `https://xxxxx.supabase.co`
   - **Anon/Public Key**: `eyJhbGc...` (long string)
4. Keep these handy for Step 3

## Step 2: Push to GitHub (2 minutes)

```bash
# Make sure you're in the project directory
cd /home/michael/clawd/life-os-dashboard

# Create a new repo on GitHub (https://github.com/new)
# Name it: life-os-dashboard
# Don't initialize with README (we already have one)

# Push your code
git remote add origin https://github.com/YOUR_USERNAME/life-os-dashboard.git
git branch -M main
git push -u origin main
```

## Step 3: Deploy to Cloudflare Pages (5 minutes)

### Connect GitHub

1. Go to [dash.cloudflare.com](https://dash.cloudflare.com)
2. Click "Workers & Pages" in the left sidebar
3. Click "Create Application"
4. Select "Pages" tab
5. Click "Connect to Git"
6. Authorize Cloudflare to access your GitHub
7. Select the `life-os-dashboard` repository
8. Click "Begin setup"

### Configure Build

1. **Project name**: `life-os-dashboard` (or whatever you want)
2. **Production branch**: `main`
3. **Framework preset**: `Next.js (Static HTML Export)`
4. **Build command**: `npm run build`
5. **Build output directory**: `out`

### Add Environment Variables

Click "Add environment variable" for each:

1. Variable name: `NEXT_PUBLIC_SUPABASE_URL`
   - Value: Your Supabase Project URL from Step 1

2. Variable name: `NEXT_PUBLIC_SUPABASE_ANON_KEY`
   - Value: Your Supabase Anon Key from Step 1

### Deploy!

1. Click "Save and Deploy"
2. Wait ~2-3 minutes for build to complete
3. You'll get a URL like: `https://life-os-dashboard.pages.dev`
4. Visit it - your dashboard is live! 🎉

## Step 4: Custom Domain (Optional)

1. In Cloudflare Pages, click your project
2. Click "Custom domains" tab
3. Click "Set up a custom domain"
4. Enter your domain (e.g., `life.yourdomain.com`)
5. Follow the DNS setup instructions
6. Wait a few minutes for SSL certificate to provision
7. Access your dashboard at your custom domain!

## Step 5: Test It Out

### Add Some Sample Data

In Supabase SQL Editor, run:

```sql
-- Test activity for each category
INSERT INTO activity_feed (action, category, status, metadata) VALUES
('Tested the dashboard - it works!', 'personal', 'success', '{"test": true}'::JSONB),
('Renjoy property sync completed', 'renjoy', 'success', '{"properties": 47}'::JSONB),
('Luminary Mind Wellness patient scheduled', 'luminary', 'success', '{"patient_count": 3}'::JSONB);

-- Test calendar event
INSERT INTO calendar_events (title, description, start_time, end_time, category) VALUES
('Test Event', 'This is a test event', NOW() + INTERVAL '1 day', NOW() + INTERVAL '1 day' + INTERVAL '1 hour', 'personal');
```

Refresh your dashboard - you should see the activities!

## Troubleshooting

### Build fails on Cloudflare
- Check that environment variables are set correctly
- Make sure `NEXT_PUBLIC_` prefix is included
- Rebuild by clicking "Retry deployment"

### No data showing up
- Check Supabase connection in browser console (F12)
- Verify environment variables match your Supabase project
- Check Supabase SQL Editor > Run simple query: `SELECT * FROM activity_feed LIMIT 5;`

### Search not working
- The `search_activity_feed()` function might not exist
- Re-run the entire `supabase-schema.sql` file
- Check Supabase logs in Dashboard > Logs

## Maintenance

### Update the code
```bash
# Make changes locally
git add .
git commit -m "Your change description"
git push

# Cloudflare will auto-deploy (takes ~2-3 minutes)
```

### Monitor usage
- Supabase: Dashboard > Reports (free tier = 500MB database, 2GB bandwidth/month)
- Cloudflare: Workers & Pages > Your Project > Analytics

## Next Steps

1. **Integrate with your systems**: Use the `logActivity()` function in your scripts
2. **Set up webhooks**: Connect Guesty, Calendly, etc. to log activities automatically
3. **Build automations**: Use the context-aware tagging in your workflows
4. **Add more views**: Customize the dashboard with additional metrics

---

**Need help?** Ask Claudia! 🐙
