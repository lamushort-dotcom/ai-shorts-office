export async function runQualityControl(env: Env, clips: unknown) {
	void env.DB;
	void clips;
	return [] as Array<{ clipId: string; approved: boolean }>;
}
