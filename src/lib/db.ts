export interface TrendRecord {
	id: string;
	niche: string;
	keyword: string;
	trend_score: number;
	source?: string;
}

export interface SourceVideoRecord {
	id: string;
	trend_id?: string;
	platform: string;
	source_url: string;
	title?: string;
	duration_seconds?: number;
	r2_raw_key?: string;
}

export interface ClipRecord {
	id: string;
	source_video_id: string;
	start_time: string;
	end_time: string;
	hook_score: number;
}

export interface RecentPublishedClip {
	id: string;
	seo_title: string | null;
	hook_score: number | null;
	platform: string | null;
	views: number | null;
	avg_watch_percentage: number | null;
}

export class ShortsDB {
	constructor(private readonly db: D1Database) {}

	async saveTrend(trend: TrendRecord): Promise<void> {
		await this.db
			.prepare(
				`INSERT INTO trends (id, niche, keyword, trend_score, source)
				 VALUES (?, ?, ?, ?, ?)`,
			)
			.bind(
				trend.id,
				trend.niche,
				trend.keyword,
				trend.trend_score,
				trend.source ?? "ai_research",
			)
			.run();
	}

	async getActiveInsights(niche: string): Promise<string[]> {
		const { results } = await this.db
			.prepare(
				`SELECT insight_summary FROM optimization_insights
				 WHERE niche = ? AND is_active = 1
				 ORDER BY confidence_score DESC LIMIT 5`,
			)
			.bind(niche)
			.all<{ insight_summary: string }>();

		return results.map((result) => result.insight_summary);
	}

	async saveOptimizationInsight(
		niche: string,
		type: "HOOK_PATTERN" | "BEST_PUBLISH_HOUR" | "TOPIC_PREFERENCE",
		summary: string,
		confidence: number,
	): Promise<void> {
		await this.db
			.prepare(
				`INSERT INTO optimization_insights
				 (niche, insight_type, insight_summary, confidence_score)
				 VALUES (?, ?, ?, ?)`,
			)
			.bind(niche, type, summary, confidence)
			.run();
	}

	async saveSourceVideo(video: SourceVideoRecord): Promise<void> {
		await this.db
			.prepare(
				`INSERT OR IGNORE INTO source_videos
				 (id, trend_id, platform, source_url, title, duration_seconds, r2_raw_key)
				 VALUES (?, ?, ?, ?, ?, ?, ?)`,
			)
			.bind(
				video.id,
				video.trend_id ?? null,
				video.platform,
				video.source_url,
				video.title ?? null,
				video.duration_seconds ?? 0,
				video.r2_raw_key ?? null,
			)
			.run();
	}

	async updateCopyrightStatus(
		videoId: string,
		status: "SAFE" | "REJECTED",
		notes: string,
	): Promise<void> {
		const pipelineStatus = status === "SAFE" ? "COPYRIGHT_CLEARED" : "ABORTED";
		await this.db
			.prepare(
				`UPDATE source_videos
				 SET copyright_status = ?, copyright_notes = ?, pipeline_status = ?
				 WHERE id = ?`,
			)
			.bind(status, notes, pipelineStatus, videoId)
			.run();
	}

	async createClipDraft(clip: ClipRecord): Promise<void> {
		await this.db
			.prepare(
				`INSERT INTO clips (id, source_video_id, start_time, end_time, hook_score)
				 VALUES (?, ?, ?, ?, ?)`,
			)
			.bind(
				clip.id,
				clip.source_video_id,
				clip.start_time,
				clip.end_time,
				clip.hook_score,
			)
			.run();
	}

	async updateClipQC(
		clipId: string,
		r2ClipKey: string,
		passed: boolean,
		score: number,
		attempts: number,
	): Promise<void> {
		const qcStatus = passed ? "PASSED" : "FAILED";
		await this.db
			.prepare(
				`UPDATE clips
				 SET r2_clip_key = ?, qc_status = ?, qc_score = ?, qc_attempts = ?,
				     updated_at = CURRENT_TIMESTAMP
				 WHERE id = ?`,
			)
			.bind(r2ClipKey, qcStatus, score, attempts, clipId)
			.run();
	}

	async updateClipSEO(
		clipId: string,
		title: string,
		description: string,
		tags: string[],
	): Promise<void> {
		await this.db
			.prepare(
				`UPDATE clips
				 SET seo_title = ?, seo_description = ?, seo_tags = ?,
				     updated_at = CURRENT_TIMESTAMP
				 WHERE id = ?`,
			)
			.bind(title, description, JSON.stringify(tags), clipId)
			.run();
	}

	async markClipPublished(
		clipId: string,
		urls: Record<string, string>,
	): Promise<void> {
		await this.db
			.prepare(
				`UPDATE clips
				 SET publish_status = 'PUBLISHED', published_urls = ?,
				     published_at = CURRENT_TIMESTAMP, updated_at = CURRENT_TIMESTAMP
				 WHERE id = ?`,
			)
			.bind(JSON.stringify(urls), clipId)
			.run();
	}

	async logPerformanceMetrics(
		clipId: string,
		platform: string,
		metrics: {
			views: number;
			likes: number;
			comments: number;
			shares: number;
			avgWatchPct: number;
		},
	): Promise<void> {
		await this.db
			.prepare(
				`INSERT INTO performance_metrics
				 (clip_id, platform, views, likes, comments, shares, avg_watch_percentage)
				 VALUES (?, ?, ?, ?, ?, ?, ?)`,
			)
			.bind(
				clipId,
				platform,
				metrics.views,
				metrics.likes,
				metrics.comments,
				metrics.shares,
				metrics.avgWatchPct,
			)
			.run();
	}

	async getRecentPublishedClips(
		limit = 20,
	): Promise<RecentPublishedClip[]> {
		const { results } = await this.db
			.prepare(
				`SELECT c.id, c.seo_title, c.hook_score, p.platform, p.views,
				        p.avg_watch_percentage
				 FROM clips c
				 LEFT JOIN performance_metrics p ON c.id = p.clip_id
				 WHERE c.publish_status = 'PUBLISHED'
				 ORDER BY c.published_at DESC LIMIT ?`,
			)
			.bind(limit)
			.all<RecentPublishedClip>();

		return results;
	}
}
