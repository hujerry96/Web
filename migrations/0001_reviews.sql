-- 產品評價：新留言先是 pending，審核通過（approved）才公開。
CREATE TABLE reviews (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  product TEXT NOT NULL DEFAULT 'spectra-studio',
  rating INTEGER NOT NULL CHECK (rating BETWEEN 1 AND 5),
  comment TEXT NOT NULL,
  name TEXT NOT NULL DEFAULT '',
  field TEXT NOT NULL DEFAULT '',
  locale TEXT NOT NULL DEFAULT 'en',
  status TEXT NOT NULL DEFAULT 'pending' CHECK (status IN ('pending', 'approved', 'rejected')),
  created_at TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%SZ', 'now')),
  reviewed_at TEXT,
  -- 只存當天加鹽後的 IP 雜湊，用來限制送出次數，無法還原成 IP。
  ip_hash TEXT NOT NULL DEFAULT ''
);
CREATE INDEX idx_reviews_product_status ON reviews (product, status, created_at);
CREATE INDEX idx_reviews_ip ON reviews (ip_hash, created_at);
