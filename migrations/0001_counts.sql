-- Daily totals of page openings and button presses. Nothing here is about one guest.
CREATE TABLE IF NOT EXISTS counts (day TEXT NOT NULL, what TEXT NOT NULL, detail TEXT NOT NULL DEFAULT '', lang TEXT NOT NULL, device TEXT NOT NULL, n INTEGER NOT NULL DEFAULT 0, PRIMARY KEY (day, what, detail, lang, device)) WITHOUT ROWID;
