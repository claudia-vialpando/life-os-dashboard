-- Life OS Mission Control - Supabase Schema
-- Database setup for activity tracking across Personal, Renjoy, and Luminary Mind Wellness

-- Enable UUID extension
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- Activity Feed Table
CREATE TABLE activity_feed (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    timestamp TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    action TEXT NOT NULL,
    category TEXT NOT NULL CHECK (category IN ('renjoy', 'personal', 'luminary')),
    status TEXT NOT NULL DEFAULT 'success' CHECK (status IN ('success', 'failed', 'pending')),
    metadata JSONB DEFAULT '{}'::JSONB,
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- Index for fast filtering and sorting
CREATE INDEX idx_activity_feed_timestamp ON activity_feed(timestamp DESC);
CREATE INDEX idx_activity_feed_category ON activity_feed(category);
CREATE INDEX idx_activity_feed_status ON activity_feed(status);
CREATE INDEX idx_activity_feed_metadata_gin ON activity_feed USING GIN (metadata);

-- Full-text search index for action field
CREATE INDEX idx_activity_feed_action_search ON activity_feed USING GIN (to_tsvector('english', action));

-- Calendar Events Table
CREATE TABLE calendar_events (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    title TEXT NOT NULL,
    description TEXT,
    start_time TIMESTAMPTZ NOT NULL,
    end_time TIMESTAMPTZ NOT NULL,
    category TEXT NOT NULL CHECK (category IN ('renjoy', 'personal', 'luminary')),
    location TEXT,
    metadata JSONB DEFAULT '{}'::JSONB,
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- Index for calendar queries
CREATE INDEX idx_calendar_events_start_time ON calendar_events(start_time);
CREATE INDEX idx_calendar_events_category ON calendar_events(category);

-- Function to update updated_at timestamp
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
    NEW.updated_at = NOW();
    RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- Trigger for activity_feed
CREATE TRIGGER update_activity_feed_updated_at BEFORE UPDATE ON activity_feed
FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

-- Trigger for calendar_events
CREATE TRIGGER update_calendar_events_updated_at BEFORE UPDATE ON calendar_events
FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

-- Function for full-text search across activity feed
CREATE OR REPLACE FUNCTION search_activity_feed(search_query TEXT)
RETURNS TABLE (
    id UUID,
    timestamp TIMESTAMPTZ,
    action TEXT,
    category TEXT,
    status TEXT,
    metadata JSONB,
    rank REAL
) AS $$
BEGIN
    RETURN QUERY
    SELECT 
        af.id,
        af.timestamp,
        af.action,
        af.category,
        af.status,
        af.metadata,
        ts_rank(to_tsvector('english', af.action), plainto_tsquery('english', search_query)) as rank
    FROM activity_feed af
    WHERE to_tsvector('english', af.action) @@ plainto_tsquery('english', search_query)
       OR af.metadata::text ILIKE '%' || search_query || '%'
    ORDER BY rank DESC, af.timestamp DESC;
END;
$$ LANGUAGE plpgsql;

-- Sample data for testing
INSERT INTO activity_feed (action, category, status, metadata) VALUES
('Synced Guesty - 47 properties updated', 'renjoy', 'success', '{"properties_count": 47, "sync_duration_ms": 3421}'::JSONB),
('Added milk to grocery list', 'personal', 'success', '{"item": "milk", "store": "Costco"}'::JSONB),
('New patient intake: John D.', 'luminary', 'success', '{"patient_initials": "JD", "appointment_type": "initial_consult"}'::JSONB),
('Barn heater temperature alert', 'personal', 'pending', '{"location": "barn", "current_temp": 45, "target_temp": 55}'::JSONB),
('Revenue report generated', 'renjoy', 'success', '{"report_type": "monthly", "revenue": 487250}'::JSONB);

INSERT INTO calendar_events (title, description, start_time, end_time, category, location) VALUES
('Renjoy Team Standup', 'Daily team sync', NOW() + INTERVAL '1 day', NOW() + INTERVAL '1 day' + INTERVAL '30 minutes', 'renjoy', 'Zoom'),
('Kennedy School Pickup', 'Pick up Kennedy from preschool', NOW() + INTERVAL '2 days' + INTERVAL '3 hours', NOW() + INTERVAL '2 days' + INTERVAL '3 hours 30 minutes', 'personal', 'Little Learners Academy'),
('Patient Appointments', 'Kim - 3 patient appointments today', NOW() + INTERVAL '1 day', NOW() + INTERVAL '1 day' + INTERVAL '6 hours', 'luminary', 'Luminary Mind Wellness Clinic');

-- Row Level Security (RLS) - Optional but recommended
ALTER TABLE activity_feed ENABLE ROW LEVEL SECURITY;
ALTER TABLE calendar_events ENABLE ROW LEVEL SECURITY;

-- Policy: Allow all operations for authenticated users (adjust as needed)
CREATE POLICY "Allow all for authenticated users" ON activity_feed
    FOR ALL USING (auth.role() = 'authenticated');

CREATE POLICY "Allow all for authenticated users" ON calendar_events
    FOR ALL USING (auth.role() = 'authenticated');

-- View for recent activity summary
CREATE VIEW recent_activity_summary AS
SELECT 
    category,
    COUNT(*) as total_events,
    COUNT(*) FILTER (WHERE status = 'success') as success_count,
    COUNT(*) FILTER (WHERE status = 'failed') as failed_count,
    COUNT(*) FILTER (WHERE status = 'pending') as pending_count,
    MAX(timestamp) as last_activity
FROM activity_feed
WHERE timestamp > NOW() - INTERVAL '7 days'
GROUP BY category;
