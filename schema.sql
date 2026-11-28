CREATE TABLE IF NOT EXISTS chat_logs (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  created_at TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%SZ', 'now')),
  question TEXT NOT NULL,
  reply TEXT,
  source TEXT NOT NULL,
  model TEXT,
  prompt_tokens INTEGER DEFAULT 0,
  output_tokens INTEGER DEFAULT 0,
  total_tokens INTEGER DEFAULT 0,
  reason TEXT
);

CREATE INDEX IF NOT EXISTS idx_chat_logs_created_at ON chat_logs(created_at);
