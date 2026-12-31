-- AUTOINCREMENT never reuses the ID of a deleted link, so an old /link/<id> address can't open another link.
CREATE TABLE links (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  title TEXT NOT NULL,
  -- NULL for an imported link that never had a URL.
  url TEXT UNIQUE,
  -- A JSON array of text.
  keywords TEXT NOT NULL DEFAULT '[]' CHECK (json_type(keywords) = 'array'),
  -- Markdown.
  notes TEXT NOT NULL DEFAULT '',
  -- Seconds.
  start_time INTEGER NOT NULL DEFAULT 0 CHECK (start_time >= 0),
  flag INTEGER NOT NULL DEFAULT 0 CHECK (flag IN (0, 1)),
  -- The number of Toronto days on which the owner saved the link.
  views INTEGER NOT NULL DEFAULT 0 CHECK (views >= 0),
  -- A Toronto day as YYYY-MM-DD, or NULL when the link was never accessed.
  last_accessed TEXT
) STRICT;
