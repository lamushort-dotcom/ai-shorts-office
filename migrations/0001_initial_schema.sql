-- ============================================================================
-- SKEMA DATABASE: AI SHORTS OFFICE (Cloudflare D1 / SQLite)
-- ============================================================================

-- 1. Tabel Tren & Kata Kunci (Output Agen #2: Trend Research)
CREATE TABLE IF NOT EXISTS trends (
    id TEXT PRIMARY KEY,
    niche TEXT NOT NULL,
    keyword TEXT NOT NULL,
    trend_score INTEGER DEFAULT 0,
    source TEXT, -- misal: 'youtube_trending', 'google_trends'
    status TEXT DEFAULT 'ACTIVE', -- ACTIVE, USED, EXPIRED
    created_at TEXT DEFAULT CURRENT_TIMESTAMP
);

-- 2. Tabel Video Sumber Mentah (Output Agen #3: Discovery & Agen #9: Copyright)
CREATE TABLE IF NOT EXISTS source_videos (
    id TEXT PRIMARY KEY,
    trend_id TEXT,
    platform TEXT NOT NULL, -- 'youtube', 'twitch', dll.
    source_url TEXT UNIQUE NOT NULL,
    title TEXT,
    duration_seconds INTEGER,
    r2_raw_key TEXT, -- Lokasi file di bucket R2: raw-videos
    copyright_status TEXT DEFAULT 'PENDING', -- PENDING, SAFE, REJECTED
    copyright_notes TEXT,
    pipeline_status TEXT DEFAULT 'DISCOVERED', -- DISCOVERED, ANALYZED, COMPLETED, ABORTED
    created_at TEXT DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (trend_id) REFERENCES trends(id) ON DELETE SET NULL
);

-- 3. Tabel Klip Shorts & Metadata (Output Agen #4, #5, #6, #7, #8)
CREATE TABLE IF NOT EXISTS clips (
    id TEXT PRIMARY KEY,
    source_video_id TEXT NOT NULL,
    start_time TEXT NOT NULL, -- format '01:15'
    end_time TEXT NOT NULL,   -- format '01:58'
    hook_score INTEGER DEFAULT 0, -- Skor potensi viral dari Agen #4
    r2_clip_key TEXT, -- Lokasi file di bucket R2: processed-clips
    qc_status TEXT DEFAULT 'PENDING', -- PENDING, PASSED, FAILED
    qc_score INTEGER DEFAULT 0,
    qc_attempts INTEGER DEFAULT 0,
    seo_title TEXT,
    seo_description TEXT,
    seo_tags TEXT, -- Disimpan dalam format JSON array string
    publish_status TEXT DEFAULT 'DRAFT', -- DRAFT, SCHEDULED, PUBLISHED, FAILED
    published_urls TEXT, -- JSON object: {"youtube": "...", "tiktok": "..."}
    published_at TEXT,
    created_at TEXT DEFAULT CURRENT_TIMESTAMP,
    updated_at TEXT DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (source_video_id) REFERENCES source_videos(id) ON DELETE CASCADE
);

-- 4. Tabel Metrik Performa Harian (Output Agen #11: Performance Analytics)
CREATE TABLE IF NOT EXISTS performance_metrics (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    clip_id TEXT NOT NULL,
    platform TEXT NOT NULL, -- 'youtube_shorts', 'tiktok', 'instagram_reels'
    views INTEGER DEFAULT 0,
    likes INTEGER DEFAULT 0,
    comments INTEGER DEFAULT 0,
    shares INTEGER DEFAULT 0,
    avg_watch_percentage REAL DEFAULT 0.0, -- Persentase retensi penonton
    recorded_at TEXT DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (clip_id) REFERENCES clips(id) ON DELETE CASCADE
);

-- 5. Tabel Memori & Strategi Optimasi (Output Agen #10: Optimization)
CREATE TABLE IF NOT EXISTS optimization_insights (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    niche TEXT NOT NULL,
    insight_type TEXT NOT NULL, -- 'HOOK_PATTERN', 'BEST_PUBLISH_HOUR', 'TOPIC_PREFERENCE'
    insight_summary TEXT NOT NULL, -- Ringkasan aturan baru untuk System Prompt agen lain
    confidence_score REAL DEFAULT 0.0,
    is_active INTEGER DEFAULT 1, -- 1 = aktif dipakai agen, 0 = arsip
    created_at TEXT DEFAULT CURRENT_TIMESTAMP
);

-- ============================================================================
-- INDEKS PENCARIAN (Mempercepat Query Agen)
-- ============================================================================
CREATE INDEX IF NOT EXISTS idx_source_videos_status ON source_videos(pipeline_status, copyright_status);
CREATE INDEX IF NOT EXISTS idx_clips_status ON clips(qc_status, publish_status);
CREATE INDEX IF NOT EXISTS idx_metrics_clip_id ON performance_metrics(clip_id);
CREATE INDEX IF NOT EXISTS idx_insights_active ON optimization_insights(niche, is_active);
