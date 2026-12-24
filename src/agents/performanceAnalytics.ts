export async function runPerformanceAnalytics(env: Env, published: unknown) {
	void env.DB;
	void published;
	return [] as Array<{ clipId: string; views: number; engagement: number }>;
}
