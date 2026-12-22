-- Monthly Wikipedia readership per property, back to July 2015. The hourly
-- signal readings start in 2026, so only this table can compare a month with
-- the same month a year earlier. One row per property, replaced each month.
CREATE TABLE IF NOT EXISTS demand_monthly (
  property_id  TEXT PRIMARY KEY REFERENCES properties(id),
  title        TEXT NOT NULL,                  -- Wikipedia article
  as_of        TEXT NOT NULL,                  -- last month in views, YYYY-MM
  views        TEXT NOT NULL,                  -- JSON array from 2015-07; null = no reading
  fetched_at   TEXT NOT NULL DEFAULT (datetime('now'))
);
