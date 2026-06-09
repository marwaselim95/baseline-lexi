-- =============================================================
--  Lexi PWA — PostgreSQL Schema (Phase 1 Baseline)
--  Target: Supabase / standard PostgreSQL 14+
-- =============================================================

-- Enable UUID generation
CREATE EXTENSION IF NOT EXISTS "pgcrypto";

-- ---------------------------------------------------------------
-- 1. USERS
-- ---------------------------------------------------------------
CREATE TABLE IF NOT EXISTS users (
  id              UUID        PRIMARY KEY DEFAULT gen_random_uuid(),
  email           TEXT        UNIQUE NOT NULL,
  display_name    TEXT        NOT NULL,
  avatar_url      TEXT,
  native_language TEXT        NOT NULL DEFAULT 'ar',   -- ISO 639-1 (Arabic)
  target_language TEXT        NOT NULL DEFAULT 'en',   -- ISO 639-1 (English)
  created_at      TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at      TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- ---------------------------------------------------------------
-- 2. VOCABULARY  (global dictionary)
-- ---------------------------------------------------------------
CREATE TABLE IF NOT EXISTS vocabulary (
  id               UUID        PRIMARY KEY DEFAULT gen_random_uuid(),
  word             TEXT        NOT NULL,
  native_translation TEXT      NOT NULL,               -- Arabic translation
  phonetic         TEXT,                               -- IPA representation
  difficulty_level SMALLINT    NOT NULL DEFAULT 1      -- 1=Beginner, 2=Intermediate, 3=Advanced
                   CHECK (difficulty_level BETWEEN 1 AND 3),
  part_of_speech   TEXT,                              -- noun, verb, adj, etc.
  audio_url        TEXT,                              -- TTS audio stub
  created_at       TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_vocabulary_word ON vocabulary USING gin(to_tsvector('english', word));
CREATE INDEX IF NOT EXISTS idx_vocabulary_word_ilike ON vocabulary (word text_pattern_ops);

-- ---------------------------------------------------------------
-- 3. CONTEXTS  (one-to-many from vocabulary)
-- ---------------------------------------------------------------
CREATE TABLE IF NOT EXISTS contexts (
  id              UUID        PRIMARY KEY DEFAULT gen_random_uuid(),
  vocabulary_id   UUID        NOT NULL REFERENCES vocabulary(id) ON DELETE CASCADE,
  industry_tag    TEXT        NOT NULL,               -- e.g. 'Technology', 'Medical', 'General'
  definition      TEXT        NOT NULL,
  example_sentence TEXT       NOT NULL,
  created_at      TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_contexts_vocab_id ON contexts(vocabulary_id);

-- ---------------------------------------------------------------
-- 4. USER_VOCAB_SRS  (core SRS tracking table)
-- ---------------------------------------------------------------
CREATE TABLE IF NOT EXISTS user_vocab_srs (
  user_id              UUID        NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  vocabulary_id        UUID        NOT NULL REFERENCES vocabulary(id) ON DELETE CASCADE,
  stage                SMALLINT    NOT NULL DEFAULT 1   -- 1 through 7 (7 = Mastered)
                       CHECK (stage BETWEEN 1 AND 7),
  next_scheduled_time  TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  stage_6_streak       SMALLINT    NOT NULL DEFAULT 0   -- Counts consecutive correct at Stage 6
                       CHECK (stage_6_streak BETWEEN 0 AND 3),
  last_reviewed_at     TIMESTAMPTZ,
  correct_count        INTEGER     NOT NULL DEFAULT 0,
  incorrect_count      INTEGER     NOT NULL DEFAULT 0,
  created_at           TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at           TIMESTAMPTZ NOT NULL DEFAULT NOW(),

  PRIMARY KEY (user_id, vocabulary_id)
);

CREATE INDEX IF NOT EXISTS idx_uvs_user_schedule
  ON user_vocab_srs(user_id, next_scheduled_time)
  WHERE stage < 7;

-- ---------------------------------------------------------------
-- 5. USER_PHONEME_SCORES
-- ---------------------------------------------------------------
CREATE TABLE IF NOT EXISTS user_phoneme_scores (
  id              UUID        PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id         UUID        NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  ipa_symbol      TEXT        NOT NULL,               -- e.g. 'ə', 'θ', 'ʃ'
  phoneme_name    TEXT        NOT NULL,               -- e.g. 'Schwa', 'Theta'
  accuracy_score  NUMERIC(5,4) NOT NULL DEFAULT 0.5  -- 0.0000 to 1.0000
                  CHECK (accuracy_score BETWEEN 0 AND 1),
  attempts        INTEGER     NOT NULL DEFAULT 0,
  last_tested_at  TIMESTAMPTZ,
  created_at      TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at      TIMESTAMPTZ NOT NULL DEFAULT NOW(),

  UNIQUE (user_id, ipa_symbol)
);

CREATE INDEX IF NOT EXISTS idx_phoneme_user_score
  ON user_phoneme_scores(user_id, accuracy_score ASC);

-- ---------------------------------------------------------------
-- Automatic updated_at trigger
-- ---------------------------------------------------------------
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = NOW();
  RETURN NEW;
END;
$$ language 'plpgsql';

CREATE TRIGGER update_users_updated_at
  BEFORE UPDATE ON users
  FOR EACH ROW EXECUTE PROCEDURE update_updated_at_column();

CREATE TRIGGER update_uvs_updated_at
  BEFORE UPDATE ON user_vocab_srs
  FOR EACH ROW EXECUTE PROCEDURE update_updated_at_column();

CREATE TRIGGER update_phoneme_updated_at
  BEFORE UPDATE ON user_phoneme_scores
  FOR EACH ROW EXECUTE PROCEDURE update_updated_at_column();
