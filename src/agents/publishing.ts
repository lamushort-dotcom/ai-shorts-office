export async function runPublishing(env: Env, metadata: unknown) {
	void env.DB;
	void metadata;
	return [] as Array<{ clipId: string; platform: string; scheduledAt: string }>;
}
