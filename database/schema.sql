-- Verkeersborden: signs, controlled tags, and search / quiz relations.
-- Adjust schema name to your platform (e.g. public).

-- Tag vocabulary (matches data/tag_definitions.json slugs)
CREATE TABLE IF NOT EXISTS verkeersborden_tag (
  id          SERIAL PRIMARY KEY,
  slug        TEXT NOT NULL UNIQUE,
  label_nl    TEXT NOT NULL,
  label_en    TEXT,
  sort_order  INT NOT NULL DEFAULT 0
);

-- One row per sign (sync from signs_index.json or your CMS)
CREATE TABLE IF NOT EXISTS verkeersborden_sign (
  id            SERIAL PRIMARY KEY,
  slug          TEXT NOT NULL UNIQUE,
  code          TEXT NOT NULL,
  category      TEXT NOT NULL DEFAULT '',
  node_id       TEXT,
  image_path    TEXT NOT NULL,
  metadata_path TEXT NOT NULL,
  explanation   TEXT NOT NULL DEFAULT '',
  updated_at    TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS idx_verkeersborden_sign_category ON verkeersborden_sign (category);
CREATE INDEX IF NOT EXISTS idx_verkeersborden_sign_code ON verkeersborden_sign (code);

CREATE TABLE IF NOT EXISTS verkeersborden_sign_tag (
  sign_id INT NOT NULL REFERENCES verkeersborden_sign (id) ON DELETE CASCADE,
  tag_id  INT NOT NULL REFERENCES verkeersborden_tag (id) ON DELETE CASCADE,
  PRIMARY KEY (sign_id, tag_id)
);

CREATE INDEX IF NOT EXISTS idx_verkeersborden_sign_tag_tag ON verkeersborden_sign_tag (tag_id);

-- Optional: situations / questions that reference multiple signs (quiz, “find the situation”)
CREATE TABLE IF NOT EXISTS verkeersborden_situation (
  id          SERIAL PRIMARY KEY,
  slug        TEXT NOT NULL UNIQUE,
  title_nl    TEXT NOT NULL,
  body_nl     TEXT,
  created_at  TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS verkeersborden_situation_sign (
  situation_id INT NOT NULL REFERENCES verkeersborden_situation (id) ON DELETE CASCADE,
  sign_id      INT NOT NULL REFERENCES verkeersborden_sign (id) ON DELETE CASCADE,
  PRIMARY KEY (situation_id, sign_id)
);

CREATE INDEX IF NOT EXISTS idx_verkeersborden_situation_sign_sign ON verkeersborden_situation_sign (sign_id);
