-- 購買點擊統計：只存每日累計次數，不存 IP、Cookie 或個人資料。
CREATE TABLE IF NOT EXISTS buy_clicks (
  day TEXT NOT NULL,
  src TEXT NOT NULL,
  locale TEXT NOT NULL,
  n INTEGER NOT NULL DEFAULT 0,
  PRIMARY KEY (day, src, locale)
);
