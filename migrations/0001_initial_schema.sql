CREATE TABLE IF NOT EXISTS videos (
	id TEXT PRIMARY KEY,
	source_url TEXT,
	r2_key TEXT,
	status TEXT NOT NULL DEFAULT 'discovered',
	created_at TEXT NOT NULL DEFAULT (datetime('now')),
	updated_at TEXT NOT NOT NULL DEFAULT (datetime('now'))
);

CREATE TABLE IF NOT EXISTS clips (
	id TEXT PRIMARY KEY,
	video_id TEXT,
	r2_key TEXT,
	status TEXT NOT NULL DEFAULT 'rendered',
	quality_approved INTEGER NOT NULL DEFAULT 0,
	copyright_permitted INTEGER NOT NULL DEFAULT 0,
	title TEXT,
	description TEXT,
	tags TEXT,
	published_at TEXT,
	created_at TEXT NOT NULL DEFAULT (datetime('now')),
	updated_at TEXT NOT NULL DEFAULT (datetime('now')),
	FOREIGN KEY (video_id) REFERENCES videos(id)
);

CREATE TABLE IF NOT EXISTS metrics (
	id INTEGER PRIMARY KEY AUTOINCREMENT,
	clip_id TEXT NOT NULL,
	platform TEXT NOT NULL,
	views INTEGER NOT NULL DEFAULT 0,
	likes INTEGER NOT NULL DEFAULT 0,
	comments INTEGER NOT NULL DEFAULT 0,
	shares INTEGER NOT NULL DEFAULT 0,
	collected_at TEXT NOT NULL DEFAULT (datetime('now')),
	FOREIGN KEY (clip_id) REFERENCES clips(id)
);

CREATE INDEX IF NOT EXISTS idx_clips_video_id ON clips(video_id);
CREATE INDEX IF NOT EXISTS idx_metrics_clip_id ON metrics(clip_id);
