-- ============================================
-- CrossPlanning — Schema Supabase
-- Exécuter dans SQL Editor de Supabase
-- ============================================

-- Table des disponibilités (cuisiniers + vidéastes)
CREATE TABLE IF NOT EXISTS availability (
  id BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  user_id TEXT NOT NULL,           -- ex: "c1", "v2"
  slot_key TEXT NOT NULL,          -- ex: "1-2-0" (weekOffset-dayIdx-slotIdx)
  status TEXT NOT NULL DEFAULT 'unavailable', -- available, maybe, unavailable
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  UNIQUE(user_id, slot_key)
);

-- Table des sessions planifiées (affectation vidéaste → cuisinier)
CREATE TABLE IF NOT EXISTS sessions (
  id BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  session_key TEXT NOT NULL UNIQUE, -- ex: "session-1-2-0-c1-v3"
  week_offset INT NOT NULL,
  day_idx INT NOT NULL,
  slot_idx INT NOT NULL,
  chef_id TEXT NOT NULL,
  vid_id TEXT NOT NULL,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Index pour accès rapide
CREATE INDEX IF NOT EXISTS idx_availability_user ON availability(user_id);
CREATE INDEX IF NOT EXISTS idx_availability_slot ON availability(slot_key);
CREATE INDEX IF NOT EXISTS idx_sessions_week ON sessions(week_offset);
CREATE INDEX IF NOT EXISTS idx_sessions_chef ON sessions(chef_id);
CREATE INDEX IF NOT EXISTS idx_sessions_vid ON sessions(vid_id);

-- Activer Row Level Security
ALTER TABLE availability ENABLE ROW LEVEL SECURITY;
ALTER TABLE sessions ENABLE ROW LEVEL SECURITY;

-- Politique : tout le monde peut lire et écrire (accès par code, pas par auth)
-- Pour un projet plus sécurisé, vous pourriez ajouter une authentification
CREATE POLICY "allow_all_availability" ON availability
  FOR ALL USING (true) WITH CHECK (true);

CREATE POLICY "allow_all_sessions" ON sessions
  FOR ALL USING (true) WITH CHECK (true);
